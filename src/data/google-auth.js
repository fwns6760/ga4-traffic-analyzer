import { execFileSync } from "node:child_process";
import { createSign } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

export const ACCESS_TOKEN_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const METADATA_TOKEN_URL =
  "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token";
const METADATA_TIMEOUT_MS = 1_500;

const tokenCache = new Map();

const base64UrlEncode = (value) =>
  Buffer.from(value)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

export function hasServiceAccountCredentials(config = {}) {
  return Boolean(
    config.credentialsJson || (config.clientEmail && config.privateKey),
  );
}

function resolveApplicationDefaultCredentialsPath(env = process.env) {
  if (env.GOOGLE_APPLICATION_CREDENTIALS) {
    return env.GOOGLE_APPLICATION_CREDENTIALS;
  }

  const configRoot = env.CLOUDSDK_CONFIG || path.join(homedir(), ".config", "gcloud");
  return path.join(configRoot, "application_default_credentials.json");
}

export function readQuotaProjectFromAdc(env = process.env) {
  const credentialsPath = resolveApplicationDefaultCredentialsPath(env);
  if (!existsSync(credentialsPath)) {
    return "";
  }

  try {
    const payload = JSON.parse(readFileSync(credentialsPath, "utf8"));
    return String(payload.quota_project_id ?? "").trim();
  } catch {
    return "";
  }
}

export function resolveServiceAccountCredentials(config = {}) {
  if (config.credentialsJson) {
    const credentials = JSON.parse(config.credentialsJson);
    return {
      clientEmail: credentials.client_email,
      privateKey: credentials.private_key,
      privateKeyId: credentials.private_key_id,
    };
  }

  return {
    clientEmail: config.clientEmail,
    privateKey: config.privateKey,
    privateKeyId: "",
  };
}

function createSignedJwt(credentials, scope = ACCESS_TOKEN_SCOPE) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = {
    alg: "RS256",
    typ: "JWT",
  };

  if (credentials.privateKeyId) {
    header.kid = credentials.privateKeyId;
  }

  const claimSet = {
    iss: credentials.clientEmail,
    scope,
    aud: TOKEN_URL,
    iat: issuedAt,
    exp: issuedAt + 3600,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaimSet = base64UrlEncode(JSON.stringify(claimSet));
  const payload = `${encodedHeader}.${encodedClaimSet}`;

  const signer = createSign("RSA-SHA256");
  signer.update(payload);
  signer.end();

  const signature = signer.sign(credentials.privateKey);
  return `${payload}.${base64UrlEncode(signature)}`;
}

async function fetchServiceAccountAccessToken(
  config,
  { scope = ACCESS_TOKEN_SCOPE, fetchImpl = fetch } = {},
) {
  const credentials = resolveServiceAccountCredentials(config);
  const cacheKey = `${config.propertyId}:${credentials.clientEmail}:${scope}`;
  const cachedToken = tokenCache.get(cacheKey);

  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.accessToken;
  }

  const assertion = createSignedJwt(credentials, scope);
  const response = await fetchImpl(TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to fetch GA4 access token: ${response.status} ${text}`);
  }

  const tokenPayload = await response.json();
  tokenCache.set(cacheKey, {
    accessToken: tokenPayload.access_token,
    expiresAt: Date.now() + (Number(tokenPayload.expires_in) * 1000),
  });

  return tokenPayload.access_token;
}

async function fetchMetadataServerToken(fetchImpl = fetch) {
  const response = await fetchImpl(METADATA_TOKEN_URL, {
    signal: AbortSignal.timeout(METADATA_TIMEOUT_MS),
    headers: {
      "Metadata-Flavor": "Google",
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`metadata server token request failed: ${response.status} ${text}`);
  }

  const payload = await response.json();
  if (!payload.access_token) {
    throw new Error("metadata server token response did not include access_token");
  }

  return payload.access_token;
}

function fetchGcloudToken(commandRunner = execFileSync) {
  const commands = [
    ["auth", "application-default", "print-access-token"],
    ["auth", "print-access-token"],
  ];

  for (const args of commands) {
    try {
      return commandRunner("gcloud", args, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
    } catch {
      // Fall through to the next local credential source.
    }
  }

  return null;
}

export async function fetchGoogleAuthContext(
  config,
  {
    scope = ACCESS_TOKEN_SCOPE,
    fetchImpl = fetch,
    commandRunner = execFileSync,
    env = process.env,
  } = {},
) {
  if (hasServiceAccountCredentials(config)) {
    return {
      accessToken: await fetchServiceAccountAccessToken(config, { scope, fetchImpl }),
      quotaProject: config.quotaProject ?? "",
    };
  }

  try {
    return {
      accessToken: await fetchMetadataServerToken(fetchImpl),
      quotaProject: config.quotaProject ?? "",
    };
  } catch {
    // Cloud runtime first, local development second.
  }

  const localToken = fetchGcloudToken(commandRunner);
  if (localToken) {
    return {
      accessToken: localToken,
      quotaProject: config.quotaProject || readQuotaProjectFromAdc(env),
    };
  }

  throw new Error(
    "GA4 live mode could not find usable Google credentials. Set GA4_CLIENT_EMAIL and GA4_PRIVATE_KEY, set GA4_CREDENTIALS_JSON, or run gcloud auth application-default login --scopes=https://www.googleapis.com/auth/analytics.readonly.",
  );
}

export async function fetchGoogleAccessToken(
  config,
  {
    scope = ACCESS_TOKEN_SCOPE,
    fetchImpl = fetch,
    commandRunner = execFileSync,
    env = process.env,
  } = {},
) {
  const authContext = await fetchGoogleAuthContext(config, {
    scope,
    fetchImpl,
    commandRunner,
    env,
  });
  return authContext.accessToken;
}
