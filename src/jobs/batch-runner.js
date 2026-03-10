import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { loadJobProfile, runJobProfile, formatTimestamp } from "./runner.js";

const PRIORITY_RANK = {
  High: 3,
  Medium: 2,
  Low: 1,
};

function normalizeBatchProfile(profile) {
  if (!profile.batchId) {
    throw new Error("Batch profile is missing batchId.");
  }

  if (!Array.isArray(profile.jobs) || profile.jobs.length === 0) {
    throw new Error("Batch profile must contain at least one job.");
  }

  return profile;
}

export async function loadBatchProfile(profilePath) {
  const raw = await readFile(profilePath, "utf8");
  return normalizeBatchProfile(JSON.parse(raw));
}

function resolveJobProfilePath(batchProfilePath, jobEntry) {
  return path.resolve(path.dirname(batchProfilePath), jobEntry.profilePath);
}

function deriveBatchPriority(jobResults) {
  return jobResults.reduce((highest, jobResult) => {
    const currentRank = PRIORITY_RANK[jobResult.report.priority] ?? 0;
    const highestRank = PRIORITY_RANK[highest] ?? 0;
    return currentRank > highestRank ? jobResult.report.priority : highest;
  }, "Low");
}

export async function runJobBatch({
  batchProfilePath,
  rootOutputDir = "output/runs",
  now = new Date(),
  overrides = {},
  env = process.env,
}) {
  const batchProfile = await loadBatchProfile(batchProfilePath);
  const timestamp = formatTimestamp(now);
  const batchOutputDir = path.resolve(rootOutputDir, timestamp);
  await mkdir(batchOutputDir, { recursive: true });

  const jobs = [];
  for (const jobEntry of batchProfile.jobs) {
    const profilePath = resolveJobProfilePath(batchProfilePath, jobEntry);
    const profile = await loadJobProfile(profilePath);
    const jobOutputDir = path.join(batchOutputDir, profile.jobId);
    const result = await runJobProfile({
      profilePath,
      profile,
      outputDir: jobOutputDir,
      now,
      overrides: {
        ...jobEntry.overrides,
        ...overrides,
      },
      env,
    });

    jobs.push({
      jobId: result.profile.jobId,
      kind: result.profile.kind,
      priority: result.report.priority,
      outputDir: result.outputDir,
      manifestPath: result.manifestPath,
      files: result.files,
      request: result.request,
    });
  }

  const batchManifest = {
    batchId: batchProfile.batchId,
    generatedAt: now.toISOString(),
    outputDir: batchOutputDir,
    latestManifestPath: path.resolve(rootOutputDir, "latest.json"),
    priority: deriveBatchPriority(jobs.map((job) => ({ report: { priority: job.priority } }))),
    jobs,
  };

  const batchManifestPath = path.join(batchOutputDir, "batch-manifest.json");
  await writeFile(batchManifestPath, JSON.stringify(batchManifest, null, 2), "utf8");

  const latestIndex = {
    batchId: batchProfile.batchId,
    generatedAt: now.toISOString(),
    outputDir: batchOutputDir,
    batchManifestPath,
    priority: batchManifest.priority,
    jobs: jobs.map((job) => ({
      jobId: job.jobId,
      kind: job.kind,
      priority: job.priority,
      manifestPath: job.manifestPath,
    })),
  };

  await writeFile(
    path.resolve(rootOutputDir, "latest.json"),
    JSON.stringify(latestIndex, null, 2),
    "utf8"
  );

  return {
    batchProfile,
    outputDir: batchOutputDir,
    batchManifestPath,
    latestIndexPath: path.resolve(rootOutputDir, "latest.json"),
    jobs,
  };
}
