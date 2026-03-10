import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { mkdtemp, readFile } from "node:fs/promises";
import os from "node:os";

import { runJobProfile } from "../src/jobs/runner.js";

test("runJobProfile writes timestamped output bundle and manifest", async () => {
  const rootOutputDir = await mkdtemp(path.join(os.tmpdir(), "ga4-job-runner-"));
  const now = new Date("2026-03-10T00:00:00Z");

  const result = await runJobProfile({
    profilePath: path.resolve("config/jobs/daily-traffic-drop.json"),
    rootOutputDir,
    now,
  });

  const manifest = JSON.parse(await readFile(result.manifestPath, "utf8"));

  assert.equal(manifest.jobId, "daily-traffic-drop");
  assert.equal(manifest.kind, "diagnose");
  assert.equal(manifest.request.startDate, "2026-03-03");
  assert.equal(manifest.request.endDate, "2026-03-09");
  assert.ok(manifest.files.some((entry) => entry.path.endsWith("traffic-drop-diagnosis.md")));
  assert.ok(manifest.files.some((entry) => entry.path.endsWith("traffic-drop-diagnosis.csv")));
});
