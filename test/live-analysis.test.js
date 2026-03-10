import test from "node:test";
import assert from "node:assert/strict";

import {
  LIVE_ANALYSIS_REPORT_PATHS,
  LIVE_ANALYSIS_SUMMARY_PATH,
  buildLiveAnalysisAppState,
  buildLiveComparisonWindows,
  resolveLiveAnalysisComparisonWindow,
} from "../src/app/live-analysis.js";

test("resolveLiveAnalysisComparisonWindow falls back to the first available report", () => {
  const reports = {
    week_over_week: { meta: { propertyId: "123" } },
    year_over_year: { meta: { propertyId: "123" } },
  };

  assert.equal(
    resolveLiveAnalysisComparisonWindow(reports, "day_over_day"),
    "week_over_week",
  );
});

test("buildLiveComparisonWindows marks only available reports as enabled", () => {
  const windows = buildLiveComparisonWindows({
    day_over_day: {},
    year_over_year: {},
  });

  assert.deepEqual(windows, [
    { key: "day_over_day", label: "前日比", available: true },
    { key: "week_over_week", label: "前週比", available: false },
    { key: "year_over_year", label: "前年比", available: true },
  ]);
});

test("buildLiveAnalysisAppState returns a ready-to-render live state", () => {
  const reports = {
    day_over_day: {
      meta: {
        propertyId: "260608310",
        generatedAt: "2026-03-10T05:14:56.320Z",
      },
      comparisonLabel: "Day over day",
    },
    week_over_week: {
      meta: {
        propertyId: "260608310",
        generatedAt: "2026-03-10T05:50:53.469Z",
      },
      comparisonLabel: "Week over week",
    },
  };

  const appState = buildLiveAnalysisAppState(reports, "week_over_week");

  assert.equal(appState.comparisonWindow, "week_over_week");
  assert.equal(appState.generatedAt, "2026-03-10T05:50:53.469Z");
  assert.equal(appState.report.comparisonLabel, "Week over week");
  assert.equal(appState.dataSource.kind, "live");
  assert.equal(appState.dataSource.summaryUrl, LIVE_ANALYSIS_SUMMARY_PATH);
  assert.equal(LIVE_ANALYSIS_REPORT_PATHS.day_over_day, "/output/live-ga4-analysis/day-over-day.json");
});
