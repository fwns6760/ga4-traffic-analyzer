import { METRICS } from "../diagnosis/report.js";

const METRIC_LABELS = {
  sessions: "Sessions",
  users: "Users",
  conversions: "Conversions",
  cvr: "CVR",
};

function formatNumber(value, fractionDigits = 0) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatPercent(value, fractionDigits = 1) {
  return `${formatNumber(value * 100, fractionDigits)}%`;
}

function formatMetricValue(metric, value) {
  if (metric === "cvr") {
    return formatPercent(value, 2);
  }

  return formatNumber(value);
}

function formatMetricLine(metric, metricSet) {
  return `- ${METRIC_LABELS[metric]}: ${formatMetricValue(metric, metricSet.current)} vs ${formatMetricValue(metric, metricSet.previous)} (${formatPercent(metricSet.change)})`;
}

function selectedMetrics(report) {
  return report.selectedMetrics ?? METRICS;
}

export function formatMarkdownReport(report) {
  const metrics = selectedMetrics(report);
  const summaryLines = metrics.map((metric) =>
    formatMetricLine(metric, report.summary.metrics[metric])
  ).join("\n");

  const droppedUrlLines = report.topDroppedUrls
    .map(
      (url) =>
        `1. ${url.pagePath} | sessions ${formatPercent(url.sessions.change)} | priority ${url.priority} | drivers ${url.drivers.join(", ")}`
    )
    .join("\n");

  const hypothesisLines = report.hypotheses
    .map(
      (hypothesis) =>
        `1. ${hypothesis.title}\n   - ${hypothesis.detail}\n   - Evidence: ${hypothesis.evidence
          .map(
            (item) =>
              `${item.dimension} / ${item.segment} (${formatPercent(item.sessionsChange)})`
          )
          .join("; ")}`
    )
    .join("\n");

  const nextCheckLines = report.nextChecks.map((check) => `- ${check}`).join("\n");

  return `# GA4 Traffic Drop Diagnosis

- Source: ${report.meta.source}
- Comparison: ${report.comparisonLabel}
- Current period: ${report.meta.request.startDate} to ${report.meta.request.endDate}
- Metrics: ${metrics.map((metric) => METRIC_LABELS[metric]).join(", ")}
- Priority: ${report.priority}
- Generated: ${report.meta.generatedAt}

## Summary
${summaryLines}

## Top Dropped URLs
${droppedUrlLines}

## Cause Hypotheses
${hypothesisLines}

## Next Checks
${nextCheckLines}
`;
}

export function formatSlackReport(report) {
  const metrics = selectedMetrics(report);
  const headline = `*GA4 Traffic Drop Diagnosis* | ${report.comparisonLabel} | Priority: *${report.priority}*`;
  const summary = metrics.map(
    (metric) =>
      `${METRIC_LABELS[metric]} ${formatPercent(report.summary.metrics[metric].change)}`
  ).join(" | ");
  const urls = report.topDroppedUrls
    .slice(0, 3)
    .map(
      (url) =>
        `• ${url.pagePath} (${formatPercent(url.sessions.change)} sessions, ${url.priority})`
    )
    .join("\n");
  const nextChecks = report.nextChecks
    .slice(0, 3)
    .map((check) => `• ${check}`)
    .join("\n");

  return `${headline}
${summary}
Top dropped URLs:
${urls}
Next checks:
${nextChecks}`;
}

export function formatCsv(report) {
  const header = [
    "page_path",
    "article_group",
    "directory",
    "comparison_window",
    "current_sessions",
    "previous_sessions",
    "sessions_change_pct",
    "users_change_pct",
    "conversions_change_pct",
    "cvr_change_pct",
    "priority",
    "drivers",
  ];

  const rows = report.topDroppedUrls.map((url) => [
    url.pagePath,
    url.articleGroup,
    url.directory,
    report.comparisonWindow,
    url.sessions.current,
    url.sessions.previous,
    (url.sessions.change * 100).toFixed(2),
    (url.users.change * 100).toFixed(2),
    (url.conversions.change * 100).toFixed(2),
    (url.cvr.change * 100).toFixed(2),
    url.priority,
    url.drivers.join(" | "),
  ]);

  return [header, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(",")
    )
    .join("\n");
}

export function formatJson(report) {
  return JSON.stringify(report, null, 2);
}

export function formatWeeklyMarkdownSummary(report) {
  const metrics = selectedMetrics(report);
  const executiveSummary = metrics
    .map((metric) => `${METRIC_LABELS[metric]} ${formatPercent(report.summary.metrics[metric].change)}`)
    .join(", ");

  const biggestShifts = report.biggestDimensionChanges
    .map(
      (item) =>
        `- ${item.dimension}: ${item.segment} (${formatPercent(item.sessionsChange)}, lost ${formatNumber(item.sessionLoss)} sessions)`
    )
    .join("\n");

  const urlLines = report.topDroppedUrls
    .slice(0, 3)
    .map(
      (url) =>
        `- ${url.pagePath} (${formatPercent(url.sessions.change)} sessions, ${url.priority})`
    )
    .join("\n");

  const nextChecks = report.nextChecks.map((check) => `- ${check}`).join("\n");

  return `# Weekly GA4 Summary

- Comparison: ${report.comparisonLabel}
- Current period: ${report.meta.request.startDate} to ${report.meta.request.endDate}
- Metrics: ${metrics.map((metric) => METRIC_LABELS[metric]).join(", ")}
- Priority: ${report.priority}

## Executive Summary
${executiveSummary}.

## Top Dropped URLs
${urlLines}

## Biggest Dimension Changes
${biggestShifts}

## Next Checks
${nextChecks}
`;
}

export function formatWeeklySlackSummary(report) {
  const metrics = selectedMetrics(report);
  const shifts = report.biggestDimensionChanges
    .slice(0, 3)
    .map(
      (item) =>
        `• ${item.dimension}: ${item.segment} (${formatPercent(item.sessionsChange)})`
    )
    .join("\n");

  const urls = report.topDroppedUrls
    .slice(0, 3)
    .map(
      (url) =>
        `• ${url.pagePath} (${formatPercent(url.sessions.change)} sessions)`
    )
    .join("\n");

  return `*Weekly GA4 Summary* | ${report.comparisonLabel} | Priority: *${report.priority}*
Summary: ${metrics.map((metric) => `${METRIC_LABELS[metric]} ${formatPercent(report.summary.metrics[metric].change)}`).join(" | ")}
Top dropped URLs:
${urls}
Biggest shifts:
${shifts}`;
}
