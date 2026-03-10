import { assertNoSensitiveFields } from "../lib/privacy.js";
import { hasServiceAccountCredentials } from "./google-auth.js";
import { loadGa4Dataset } from "./ga4-client.js";
import { mockDataset } from "./mock-dataset.js";
import { buildPeriods } from "./periods.js";

const clone = (value) => structuredClone(value);

function applyRequestMetadata(dataset, request = {}) {
  dataset.meta.periods = buildPeriods(request, dataset.meta.periods);
  dataset.meta.request = {
    source: request.source ?? dataset.meta.source,
    comparisonWindow: request.comparisonWindow ?? "day_over_day",
    metrics: Array.isArray(request.metrics) && request.metrics.length > 0
      ? request.metrics
      : ["sessions", "users", "conversions", "cvr"],
    startDate: request.startDate ?? dataset.meta.periods.current.start,
    endDate: request.endDate ?? dataset.meta.periods.current.end,
  };

  return dataset;
}

export function getGa4Config(env = process.env) {
  const credentialsJson = env.GA4_CREDENTIALS_JSON?.trim() ?? "";
  const privateKey = (env.GA4_PRIVATE_KEY ?? "").replace(/\\n/g, "\n").trim();

  return {
    propertyId: env.GA4_PROPERTY_ID?.trim() ?? "",
    accountId: env.GA4_ACCOUNT_ID?.trim() ?? "",
    clientEmail: env.GA4_CLIENT_EMAIL?.trim() ?? "",
    privateKey,
    credentialsJson,
    quotaProject:
      env.GA4_QUOTA_PROJECT?.trim() ??
      env.GOOGLE_CLOUD_QUOTA_PROJECT?.trim() ??
      "",
  };
}

export function isGa4Configured(config) {
  return Boolean(
    config.propertyId &&
      hasServiceAccountCredentials(config)
  );
}

export function loadMockDataset(request = {}) {
  const dataset = clone(mockDataset);
  return applyRequestMetadata(dataset, request);
}

export async function loadDataset({ source = "mock", request = {}, env = process.env } = {}) {
  let dataset;

  if (source === "mock") {
    dataset = loadMockDataset(request);
  } else if (source === "ga4") {
    const config = getGa4Config(env);

    if (!config.propertyId) {
      throw new Error(
        "GA4 live mode requires GA4_PROPERTY_ID. For authentication, set GA4_CREDENTIALS_JSON, set GA4_CLIENT_EMAIL plus GA4_PRIVATE_KEY, or use gcloud auth application-default login."
      );
    }

    dataset = await loadGa4Dataset({ config, request });
  } else {
    throw new Error(`Unsupported data source: ${source}`);
  }

  applyRequestMetadata(dataset, request);
  assertNoSensitiveFields(dataset);
  return dataset;
}
