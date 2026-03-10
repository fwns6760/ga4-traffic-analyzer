import { mockDataset } from "../data/mock-dataset.js";
import { buildPeriods } from "../data/periods.js";
import {
  COMPARISON_WINDOWS,
  WINDOW_LABELS,
  createTrafficDropReport,
} from "../diagnosis/report.js";

function loadBrowserMockDataset(request = {}) {
  const dataset = structuredClone(mockDataset);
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

export function getBrowserAppState(comparisonWindow = "day_over_day") {
  const dataset = loadBrowserMockDataset({ comparisonWindow, source: "mock" });
  const report = createTrafficDropReport({ dataset, comparisonWindow });

  return {
    generatedAt: dataset.meta.generatedAt,
    comparisonWindows: COMPARISON_WINDOWS.map((key) => ({
      key,
      label: WINDOW_LABELS[key],
    })),
    report,
  };
}
