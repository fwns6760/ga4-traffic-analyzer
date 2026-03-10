import test from "node:test";
import assert from "node:assert/strict";

import { mockDataset } from "../src/data/mock-dataset.js";
import { createTrafficDropReport } from "../src/diagnosis/report.js";

test("traffic drop report prioritizes severe mock drops", () => {
  const report = createTrafficDropReport({
    dataset: structuredClone(mockDataset),
    comparisonWindow: "day_over_day",
  });

  assert.equal(report.priority, "High");
  assert.equal(report.summary.triggered, true);
  assert.ok(report.topDroppedUrls.length > 0);
  assert.ok(report.hypotheses.length > 0);
  assert.ok(report.topDroppedUrls.every((url) => url.sessions.change <= -0.5 || url.conversions.change <= -0.5 || url.users.change <= -0.5 || url.cvr.change <= -0.5));
});

test("traffic drop report respects selected metric subsets", () => {
  const report = createTrafficDropReport({
    dataset: structuredClone(mockDataset),
    comparisonWindow: "week_over_week",
    metrics: ["sessions", "conversions"],
  });

  assert.deepEqual(report.selectedMetrics, ["sessions", "conversions"]);
  assert.deepEqual(report.summary.triggeredMetrics, ["sessions", "conversions"]);
  assert.equal(report.anomalyCards.length, 2);
});
