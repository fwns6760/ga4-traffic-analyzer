import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { createDatasetRequest } from "../data/request.js";
import { shiftDate, toIsoDate } from "../data/periods.js";
import { loadDataset } from "../data/source.js";
import { createTrafficDropReport } from "../diagnosis/report.js";
import {
  formatCsv,
  formatJson,
  formatMarkdownReport,
  formatSlackReport,
  formatWeeklyMarkdownSummary,
  formatWeeklySlackSummary,
} from "../reporting/formatters.js";

const JOB_KIND_CONFIG = {
  diagnose: {
    fileBase: "traffic-drop-diagnosis",
    createReport: ({ dataset, request }) =>
      createTrafficDropReport({
        dataset,
        comparisonWindow: request.comparisonWindow,
        metrics: request.metrics,
      }),
    outputs: {
      markdown: formatMarkdownReport,
      slack: formatSlackReport,
      csv: formatCsv,
      json: formatJson,
    },
  },
  "weekly-summary": {
    fileBase: "weekly-summary",
    createReport: ({ dataset, request }) =>
      createTrafficDropReport({
        dataset,
        comparisonWindow: request.comparisonWindow,
        metrics: request.metrics,
      }),
    outputs: {
      markdown: formatWeeklyMarkdownSummary,
      slack: formatWeeklySlackSummary,
      json: formatJson,
    },
  },
};

export function formatTimestamp(now = new Date()) {
  return now.toISOString().replaceAll(":", "").replaceAll("-", "").replace(/\.\d{3}Z$/, "Z");
}

function resolvePeriodFromProfile(period = {}, now = new Date()) {
  if (!period || Object.keys(period).length === 0) {
    return {};
  }

  if (period.startDate && period.endDate) {
    return {
      startDate: period.startDate,
      endDate: period.endDate,
    };
  }

  const days = Number(period.days ?? 7);
  const endOffsetDays = Number(period.endOffsetDays ?? 1);
  const endDateObject = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() - endOffsetDays
  ));
  const endDate = toIsoDate(endDateObject);
  const startDate = shiftDate(endDate, -(days - 1));

  return {
    startDate,
    endDate,
  };
}

function normalizeProfile(profile) {
  if (!profile.jobId) {
    throw new Error("Job profile is missing jobId.");
  }

  if (!JOB_KIND_CONFIG[profile.kind]) {
    throw new Error(`Unsupported job kind "${profile.kind}".`);
  }

  return profile;
}

export async function loadJobProfile(profilePath) {
  const raw = await readFile(profilePath, "utf8");
  return normalizeProfile(JSON.parse(raw));
}

export function createJobRequest(profile, overrides = {}, now = new Date()) {
  const period = resolvePeriodFromProfile(profile.period, now);

  return createDatasetRequest({
    comparisonWindow:
      overrides.comparison ??
      profile.request?.comparison ??
      profile.request?.comparisonWindow,
    fallbackComparisonWindow:
      profile.kind === "weekly-summary" ? "week_over_week" : "day_over_day",
    metrics: overrides.metrics ?? profile.request?.metrics,
    startDate: overrides.start ?? period.startDate ?? profile.request?.startDate,
    endDate: overrides.end ?? period.endDate ?? profile.request?.endDate,
    source: overrides.source ?? profile.request?.source ?? "mock",
  });
}

async function writeBundle(outputDir, fileBase, report, outputs) {
  await mkdir(outputDir, { recursive: true });

  const files = [];
  for (const [format, formatter] of Object.entries(outputs)) {
    const extension = format === "slack" ? "txt" : format === "markdown" ? "md" : format;
    const filename = `${fileBase}.${extension}`;
    const absolutePath = path.join(outputDir, filename);
    await writeFile(absolutePath, formatter(report), "utf8");
    files.push({
      format,
      path: absolutePath,
    });
  }

  return files;
}

export async function runJobProfile({
  profilePath,
  profile = null,
  rootOutputDir = "output/runs",
  outputDir = null,
  now = new Date(),
  overrides = {},
  env = process.env,
}) {
  const resolvedProfile = profile ?? await loadJobProfile(profilePath);
  const request = createJobRequest(resolvedProfile, overrides, now);
  const dataset = await loadDataset({ source: request.source, request, env });
  const config = JOB_KIND_CONFIG[resolvedProfile.kind];
  const report = config.createReport({ dataset, request });
  const timestamp = formatTimestamp(now);
  const resolvedOutputDir = outputDir
    ? path.resolve(outputDir)
    : path.resolve(rootOutputDir, resolvedProfile.jobId, timestamp);
  const files = await writeBundle(resolvedOutputDir, config.fileBase, report, config.outputs);
  const manifest = {
    jobId: resolvedProfile.jobId,
    kind: resolvedProfile.kind,
    generatedAt: now.toISOString(),
    outputDir: resolvedOutputDir,
    request,
    files,
    priority: report.priority,
  };

  const manifestPath = path.join(resolvedOutputDir, "manifest.json");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf8");

  return {
    profile: resolvedProfile,
    request,
    report,
    outputDir: resolvedOutputDir,
    manifestPath,
    files,
  };
}
