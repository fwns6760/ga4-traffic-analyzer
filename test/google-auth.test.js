import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  ACCESS_TOKEN_SCOPE,
  fetchGoogleAuthContext,
  fetchGoogleAccessToken,
  hasServiceAccountCredentials,
  readQuotaProjectFromAdc,
} from "../src/data/google-auth.js";

const jsonResponse = (value) =>
  new Response(JSON.stringify(value), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

test("hasServiceAccountCredentials detects both JSON and split key config", () => {
  assert.equal(hasServiceAccountCredentials({ credentialsJson: "{}", clientEmail: "", privateKey: "" }), true);
  assert.equal(hasServiceAccountCredentials({ credentialsJson: "", clientEmail: "svc@example.com", privateKey: "pem" }), true);
  assert.equal(hasServiceAccountCredentials({ credentialsJson: "", clientEmail: "svc@example.com", privateKey: "" }), false);
});

test("fetchGoogleAccessToken prefers service-account credentials when configured", async () => {
  const { privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
    publicKeyEncoding: { type: "spki", format: "pem" },
  });

  let tokenRequestCount = 0;
  const accessToken = await fetchGoogleAccessToken(
    {
      propertyId: "123456789",
      clientEmail: "service-account@example.iam.gserviceaccount.com",
      privateKey,
      credentialsJson: "",
    },
    {
      fetchImpl: async (url, options = {}) => {
        tokenRequestCount += 1;
        assert.equal(url, "https://oauth2.googleapis.com/token");
        assert.match(String(options.body), /grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer/);
        return jsonResponse({ access_token: "service-account-token", expires_in: 3600 });
      },
      commandRunner: () => {
        throw new Error("gcloud should not be used when service-account credentials are configured");
      },
    },
  );

  assert.equal(accessToken, "service-account-token");
  assert.equal(tokenRequestCount, 1);
});

test("fetchGoogleAccessToken falls back to metadata server before gcloud", async () => {
  let metadataCalls = 0;
  const accessToken = await fetchGoogleAccessToken(
    {
      propertyId: "123456789",
      credentialsJson: "",
      clientEmail: "",
      privateKey: "",
    },
    {
      fetchImpl: async (url) => {
        metadataCalls += 1;
        assert.equal(
          url,
          "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
        );
        return jsonResponse({ access_token: "metadata-token" });
      },
      commandRunner: () => {
        throw new Error("gcloud should not be used when metadata server returns a token");
      },
    },
  );

  assert.equal(accessToken, "metadata-token");
  assert.equal(metadataCalls, 1);
});

test("fetchGoogleAccessToken falls back to gcloud ADC when metadata server is unavailable", async () => {
  let commandCount = 0;
  const accessToken = await fetchGoogleAccessToken(
    {
      propertyId: "123456789",
      credentialsJson: "",
      clientEmail: "",
      privateKey: "",
    },
    {
      fetchImpl: async () => {
        throw new Error("metadata server unavailable");
      },
      commandRunner: (command, args) => {
        commandCount += 1;
        assert.equal(command, "gcloud");
        assert.deepEqual(args, ["auth", "application-default", "print-access-token"]);
        return "gcloud-token\n";
      },
    },
  );

  assert.equal(accessToken, "gcloud-token");
  assert.equal(commandCount, 1);
});

test("readQuotaProjectFromAdc reads quota_project_id from local ADC credentials", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "ga4-adc-"));
  const configDirectory = path.join(directory, "gcloud");
  await mkdir(configDirectory, { recursive: true });
  await writeFile(
    path.join(configDirectory, "application_default_credentials.json"),
    JSON.stringify({
      client_id: "client-id",
      client_secret: "client-secret",
      refresh_token: "refresh-token",
      type: "authorized_user",
      quota_project_id: "baseballsite",
    }),
    "utf8",
  );

  assert.equal(
    readQuotaProjectFromAdc({
      CLOUDSDK_CONFIG: configDirectory,
    }),
    "baseballsite",
  );
});

test("fetchGoogleAuthContext includes quota project from config for local ADC tokens", async () => {
  const authContext = await fetchGoogleAuthContext(
    {
      propertyId: "123456789",
      credentialsJson: "",
      clientEmail: "",
      privateKey: "",
      quotaProject: "baseballsite",
    },
    {
      fetchImpl: async () => {
        throw new Error("metadata server unavailable");
      },
      commandRunner: () => "gcloud-token\n",
    },
  );

  assert.deepEqual(authContext, {
    accessToken: "gcloud-token",
    quotaProject: "baseballsite",
  });
});

test("fetchGoogleAccessToken explains how to bootstrap ADC when no auth method is usable", async () => {
  await assert.rejects(
    () =>
      fetchGoogleAccessToken(
        {
          propertyId: "123456789",
          credentialsJson: "",
          clientEmail: "",
          privateKey: "",
        },
        {
          fetchImpl: async () => {
            throw new Error("metadata server unavailable");
          },
          commandRunner: () => {
            throw new Error("gcloud unavailable");
          },
        },
      ),
    new RegExp(`gcloud auth application-default login --scopes=${ACCESS_TOKEN_SCOPE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`),
  );
});
