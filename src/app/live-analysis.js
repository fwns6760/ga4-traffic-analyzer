import { COMPARISON_WINDOWS, WINDOW_LABELS } from "../diagnosis/report.js";

export const LIVE_ANALYSIS_REPORT_PATHS = {
  day_over_day: "/output/live-ga4-analysis/day-over-day.json",
  week_over_week: "/output/live-ga4-analysis/week-over-week.json",
  year_over_year: "/output/live-ga4-analysis/year-over-year.json",
};

export const LIVE_ANALYSIS_SUMMARY_PATH = "/output/live-ga4-analysis/analysis-summary.md";

export function resolveLiveAnalysisComparisonWindow(reports, requestedWindow = "day_over_day") {
  if (reports?.[requestedWindow]) {
    return requestedWindow;
  }

  return COMPARISON_WINDOWS.find((window) => reports?.[window]) ?? requestedWindow;
}

export function buildLiveComparisonWindows(reports) {
  return COMPARISON_WINDOWS.map((window) => ({
    key: window,
    label: WINDOW_LABELS[window],
    available: Boolean(reports?.[window]),
  }));
}

export function buildLiveAnalysisAppState(reports, requestedWindow = "day_over_day") {
  const comparisonWindow = resolveLiveAnalysisComparisonWindow(reports, requestedWindow);
  const report = reports?.[comparisonWindow];

  if (!report) {
    return null;
  }

  return {
    comparisonWindow,
    comparisonWindows: buildLiveComparisonWindows(reports),
    generatedAt: report.meta?.generatedAt ?? null,
    report,
    dataSource: {
      kind: "live",
      label: "最新 live GA4",
      shortLabel: "live GA4",
      detail: report.meta?.propertyId
        ? `プロパティ ${report.meta.propertyId}`
        : "最新の分析成果物",
      summaryUrl: LIVE_ANALYSIS_SUMMARY_PATH,
    },
  };
}
