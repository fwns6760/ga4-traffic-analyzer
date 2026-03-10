import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { mkdtemp, readFile } from "node:fs/promises";
import os from "node:os";

import { runJobBatch } from "../src/jobs/batch-runner.js";

test("runJobBatch writes batch manifest and latest index", async () => {
  const rootOutputDir = await mkdtemp(path.join(os.tmpdir(), "ga4-batch-runner-"));
  const now = new Date("2026-03-10T00:00:00Z");

  const result = await runJobBatch({
    batchProfilePath: path.resolve("config/batches/scheduled-default.json"),
    rootOutputDir,
    now,
  });

  const batchManifest = JSON.parse(await readFile(result.batchManifestPath, "utf8"));
  const latestIndex = JSON.parse(await readFile(result.latestIndexPath, "utf8"));

  assert.equal(batchManifest.batchId, "scheduled-default");
  assert.equal(batchManifest.jobs.length, 2);
  assert.equal(latestIndex.batchId, "scheduled-default");
  assert.equal(latestIndex.jobs.length, 2);
  assert.ok(batchManifest.jobs.some((job) => job.jobId === "daily-traffic-drop"));
  assert.ok(batchManifest.jobs.some((job) => job.jobId === "weekly-summary"));
});
