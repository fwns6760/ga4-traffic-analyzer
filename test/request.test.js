import test from "node:test";
import assert from "node:assert/strict";

import { createDatasetRequest, resolveMetricSelection } from "../src/data/request.js";

test("resolveMetricSelection defaults to all supported metrics", () => {
  assert.deepEqual(resolveMetricSelection(), [
    "sessions",
    "users",
    "conversions",
    "cvr",
  ]);
});

test("createDatasetRequest normalizes explicit dates and metrics", () => {
  const request = createDatasetRequest({
    comparisonWindow: "week_over_week",
    fallbackComparisonWindow: "day_over_day",
    metrics: "sessions,conversions",
    startDate: "2026-03-03",
    endDate: "2026-03-09",
    source: "mock",
  });

  assert.deepEqual(request, {
    source: "mock",
    comparisonWindow: "week_over_week",
    metrics: ["sessions", "conversions"],
    startDate: "2026-03-03",
    endDate: "2026-03-09",
  });
});

test("createDatasetRequest rejects incomplete date ranges", () => {
  assert.throws(
    () =>
      createDatasetRequest({
        comparisonWindow: "day_over_day",
        fallbackComparisonWindow: "day_over_day",
        metrics: "sessions",
        startDate: "2026-03-03",
        source: "mock",
      }),
    /Both --start and --end must be provided together/
  );
});
