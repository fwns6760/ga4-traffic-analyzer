import test from "node:test";
import assert from "node:assert/strict";

import {
  RUN_INDEX_PATH,
  buildRunHistoryViewModel,
  toPublicArtifactPath,
} from "../src/app/run-history.js";

test("toPublicArtifactPath normalizes filesystem paths to served output paths", () => {
  assert.equal(
    toPublicArtifactPath("/home/user/repo/output/runs/latest.json"),
    "/output/runs/latest.json",
  );
  assert.equal(
    toPublicArtifactPath("C:\\repo\\output\\runs\\latest.json"),
    "/output/runs/latest.json",
  );
  assert.equal(toPublicArtifactPath("/output/runs/latest.json"), "/output/runs/latest.json");
  assert.equal(toPublicArtifactPath(null), null);
});

test("buildRunHistoryViewModel merges batch details into latest index jobs", () => {
  const viewModel = buildRunHistoryViewModel(
    {
      batchId: "scheduled-default",
      generatedAt: "2026-03-10T00:00:00.000Z",
      priority: "High",
      batchManifestPath: "/repo/output/runs/20260310T000000Z/batch-manifest.json",
      jobs: [
        {
          jobId: "daily-traffic-drop",
          kind: "diagnose",
          priority: "High",
          manifestPath: "/repo/output/runs/20260310T000000Z/daily-traffic-drop/manifest.json",
        },
      ],
    },
    {
      jobs: [
        {
          jobId: "daily-traffic-drop",
          request: {
            source: "mock",
            comparisonWindow: "day_over_day",
            metrics: ["sessions", "users"],
            startDate: "2026-03-03",
            endDate: "2026-03-09",
          },
          files: [
            {
              format: "markdown",
              path: "/repo/output/runs/20260310T000000Z/daily-traffic-drop/report.md",
            },
          ],
        },
      ],
    },
  );

  assert.equal(viewModel.latestIndexUrl, RUN_INDEX_PATH);
  assert.equal(viewModel.batchManifestUrl, "/output/runs/20260310T000000Z/batch-manifest.json");
  assert.equal(viewModel.jobs[0].manifestUrl, "/output/runs/20260310T000000Z/daily-traffic-drop/manifest.json");
  assert.deepEqual(viewModel.jobs[0].request.metrics, ["sessions", "users"]);
  assert.equal(viewModel.jobs[0].files[0].url, "/output/runs/20260310T000000Z/daily-traffic-drop/report.md");
});
