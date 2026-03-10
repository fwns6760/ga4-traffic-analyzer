import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";

import { loadProjectEnv, parseEnvFile } from "../src/lib/env.js";

test("parseEnvFile handles comments, quotes, and export prefixes", () => {
  const parsed = parseEnvFile(`
# comment
GA4_PROPERTY_ID=123456789
export GA4_CLIENT_EMAIL="service-account@example.com"
GA4_PRIVATE_KEY='-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----'
GA4_SOURCE=ga4
`);

  assert.deepEqual(parsed, {
    GA4_PROPERTY_ID: "123456789",
    GA4_CLIENT_EMAIL: "service-account@example.com",
    GA4_PRIVATE_KEY: "-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----",
    GA4_SOURCE: "ga4",
  });
});

test("loadProjectEnv assigns values from .env without overriding existing env", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "ga4-traffic-analyzer-env-"));
  const envFilePath = path.join(directory, ".env");
  await writeFile(
    envFilePath,
    [
      "GA4_PROPERTY_ID=123456789",
      "GA4_SOURCE=ga4",
      "GA4_CLIENT_EMAIL=service-account@example.com",
    ].join("\n"),
    "utf8",
  );

  const env = {
    GA4_SOURCE: "mock",
  };

  const result = loadProjectEnv({ envFilePath, env });

  assert.equal(result.loaded, true);
  assert.deepEqual(result.assignedKeys.sort(), ["GA4_CLIENT_EMAIL", "GA4_PROPERTY_ID"]);
  assert.deepEqual(env, {
    GA4_PROPERTY_ID: "123456789",
    GA4_SOURCE: "mock",
    GA4_CLIENT_EMAIL: "service-account@example.com",
  });
});
