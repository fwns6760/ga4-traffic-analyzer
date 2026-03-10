import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";

import { mockDataset } from "../src/data/mock-dataset.js";
import { getGa4Config, isGa4Configured, loadDataset } from "../src/data/source.js";

const dimensionMap = {
  landingPage: ["dimensions", "landing_page"],
  sessionSourceMedium: ["dimensions", "source_medium"],
  sessionManualSourceMedium: ["dimensions", "source_medium"],
  deviceCategory: ["dimensions", "device"],
  country: ["dimensions", "country"],
  newVsReturning: ["dimensions", "new_returning"],
  sessionCampaignName: ["dimensions", "campaign"],
  sessionManualCampaignName: ["dimensions", "campaign"],
  sessionDefaultChannelGroup: ["dimensions", "default_channel_group"],
  sessionPrimaryChannelGroup: ["dimensions", "default_channel_group"],
  contentGroup: ["dimensions", "content_group"],
  pagePath: ["granularities", "page_path"],
  unifiedPagePathScreen: ["granularities", "page_path"],
};

const jsonResponse = (value) =>
  new Response(JSON.stringify(value), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

const metricsFor = (source, rangeName) => {
  const snapshot = rangeName === "current" ? source.current : source.previous[rangeName];
  return {
    sessions: String(snapshot.sessions),
    totalUsers: String(snapshot.users),
    keyEvents: String(snapshot.conversions),
  };
};

const rowsForSegments = (segments, requestedDimensions, dateRanges) =>
  segments.flatMap((segment) =>
    dateRanges.map((range) => ({
      dimensionValues: [
        ...requestedDimensions.map((name) => {
          if (name === "contentGroup") {
            return { value: segment.articleGroup || segment.label };
          }

          return { value: name === "pagePath" ? segment.key : segment.label };
        }),
        { value: range.name },
      ],
      metricValues: ["sessions", "totalUsers", "keyEvents"].map((metric) => ({
        value: metricsFor(segment, range.name)[metric],
      })),
    }))
  );

test("getGa4Config normalizes environment inputs and supports escaped newlines", () => {
  const config = getGa4Config({
    GA4_PROPERTY_ID: " 123456789 ",
    GA4_ACCOUNT_ID: " analytics-account ",
    GA4_CLIENT_EMAIL: " service-account@example.iam.gserviceaccount.com ",
    GA4_PRIVATE_KEY: "-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----\\n",
    GA4_CREDENTIALS_JSON: "  ",
  });

  assert.deepEqual(config, {
    propertyId: "123456789",
    accountId: "analytics-account",
    clientEmail: "service-account@example.iam.gserviceaccount.com",
    privateKey: "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----",
    credentialsJson: "",
    quotaProject: "",
  });
  assert.equal(isGa4Configured(config), true);
});

test("isGa4Configured accepts credentials JSON and rejects incomplete settings", () => {
  assert.equal(
    isGa4Configured({
      propertyId: "123456789",
      credentialsJson: "{\"client_email\":\"svc@example.com\",\"private_key\":\"pem\"}",
      clientEmail: "",
      privateKey: "",
    }),
    true,
  );

  assert.equal(
    isGa4Configured({
      propertyId: "123456789",
      credentialsJson: "",
      clientEmail: "svc@example.com",
      privateKey: "",
    }),
    false,
  );
});

test("loadDataset rejects ga4 mode when credentials are missing", async () => {
  await assert.rejects(
    () =>
      loadDataset({
        source: "ga4",
        request: {
          source: "ga4",
          comparisonWindow: "day_over_day",
        },
        env: {
          GA4_PROPERTY_ID: "123456789",
        },
      }),
    /gcloud auth application-default login/,
  );
});

test("loadDataset rejects ga4 mode when property id is missing", async () => {
  await assert.rejects(
    () =>
      loadDataset({
        source: "ga4",
        request: {
          source: "ga4",
          comparisonWindow: "day_over_day",
        },
        env: {},
      }),
    /GA4 live mode requires GA4_PROPERTY_ID/,
  );
});

test("loadDataset normalizes mocked GA4 Data API responses", async () => {
  const originalFetch = globalThis.fetch;
  const { privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
    publicKeyEncoding: { type: "spki", format: "pem" },
  });

  globalThis.fetch = async (url, options = {}) => {
    const stringUrl = typeof url === "string" ? url : url.toString();

    if (stringUrl === "https://oauth2.googleapis.com/token") {
      return jsonResponse({ access_token: "stub-token", expires_in: 3600 });
    }

    if (stringUrl.endsWith("/metadata")) {
      return jsonResponse({
        dimensions: Object.keys(dimensionMap).map((apiName) => ({
          apiName,
          deprecatedApiNames: [],
        })),
        metrics: [
          { apiName: "sessions", deprecatedApiNames: [] },
          { apiName: "totalUsers", deprecatedApiNames: [] },
          { apiName: "keyEvents", deprecatedApiNames: ["conversions"] },
        ],
      });
    }

    if (stringUrl.includes(":runReport")) {
      const requestBody = JSON.parse(options.body);
      const requestedDimensions = (requestBody.dimensions ?? []).map((item) => item.name);
      const dateRanges = requestBody.dateRanges ?? [];
      assert.equal(dateRanges[0]?.startDate, "2026-03-03");
      assert.equal(dateRanges[0]?.endDate, "2026-03-09");
      assert.equal(dateRanges[1]?.startDate, "2026-02-24");
      assert.equal(dateRanges[1]?.endDate, "2026-03-02");

      if (requestedDimensions.length === 0) {
        return jsonResponse({
          dimensionHeaders: [{ name: "dateRange" }],
          metricHeaders: [{ name: "sessions" }, { name: "totalUsers" }, { name: "keyEvents" }],
          rows: dateRanges.map((range) => ({
            dimensionValues: [{ value: range.name }],
            metricValues: ["sessions", "totalUsers", "keyEvents"].map((metric) => ({
              value: metricsFor(mockDataset.summary, range.name)[metric],
            })),
          })),
        });
      }

      const [rootKey, dataKey] = dimensionMap[requestedDimensions[0]];
      const segments = mockDataset[rootKey][dataKey];

      return jsonResponse({
        dimensionHeaders: [...requestedDimensions.map((name) => ({ name })), { name: "dateRange" }],
        metricHeaders: [{ name: "sessions" }, { name: "totalUsers" }, { name: "keyEvents" }],
        rows: rowsForSegments(segments, requestedDimensions, dateRanges),
      });
    }

    throw new Error(`Unexpected URL: ${stringUrl}`);
  };

  try {
    const dataset = await loadDataset({
      source: "ga4",
      request: {
        source: "ga4",
        comparisonWindow: "day_over_day",
        startDate: "2026-03-03",
        endDate: "2026-03-09",
        metrics: ["sessions", "users", "conversions", "cvr"],
      },
      env: {
        GA4_PROPERTY_ID: "123456789",
        GA4_CLIENT_EMAIL: "service-account@example.iam.gserviceaccount.com",
        GA4_PRIVATE_KEY: privateKey,
        GA4_CREDENTIALS_JSON: "",
      },
    });

    assert.equal(dataset.meta.source, "ga4");
    assert.equal(dataset.summary.current.sessions, 1200);
    assert.equal(dataset.dimensions.source_medium[0].label, "google / organic");
    assert.equal(dataset.granularities.page_path[0].articleGroup, "GA4 Guides");
    assert.equal(dataset.granularities.directory[0].key, "/guides");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
