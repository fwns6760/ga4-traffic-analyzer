import { COMPARISON_WINDOWS, METRICS } from "../diagnosis/report.js";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const normalizeMetricToken = (value) => String(value).trim().toLowerCase();

export function resolveComparisonWindow(value, fallback) {
  const candidate = value ?? fallback;

  if (!COMPARISON_WINDOWS.includes(candidate)) {
    throw new Error(
      `Unsupported comparison window "${candidate}". Expected one of: ${COMPARISON_WINDOWS.join(", ")}`
    );
  }

  return candidate;
}

export function resolveMetricSelection(value) {
  if (!value) {
    return [...METRICS];
  }

  const selectedMetrics = (Array.isArray(value) ? value : String(value).split(","))
    .map(normalizeMetricToken)
    .filter(Boolean);

  if (selectedMetrics.length === 0) {
    throw new Error("At least one metric must be selected.");
  }

  const invalidMetrics = selectedMetrics.filter((metric) => !METRICS.includes(metric));
  if (invalidMetrics.length > 0) {
    throw new Error(
      `Unsupported metrics "${invalidMetrics.join(", ")}". Expected one of: ${METRICS.join(", ")}`
    );
  }

  return [...new Set(selectedMetrics)];
}

function assertIsoDate(value, label) {
  if (!ISO_DATE_PATTERN.test(value)) {
    throw new Error(`${label} must be in YYYY-MM-DD format.`);
  }
}

export function resolveDateRange({ startDate, endDate }) {
  if (!startDate && !endDate) {
    return {
      startDate: null,
      endDate: null,
    };
  }

  if (!startDate || !endDate) {
    throw new Error("Both --start and --end must be provided together.");
  }

  assertIsoDate(startDate, "--start");
  assertIsoDate(endDate, "--end");

  if (startDate > endDate) {
    throw new Error("--start must be on or before --end.");
  }

  return {
    startDate,
    endDate,
  };
}

export function createDatasetRequest({
  comparisonWindow,
  fallbackComparisonWindow,
  metrics,
  startDate,
  endDate,
  source,
}) {
  const normalizedComparisonWindow = resolveComparisonWindow(
    comparisonWindow,
    fallbackComparisonWindow
  );
  const normalizedDateRange = resolveDateRange({ startDate, endDate });

  return {
    source,
    comparisonWindow: normalizedComparisonWindow,
    metrics: resolveMetricSelection(metrics),
    ...normalizedDateRange,
  };
}
