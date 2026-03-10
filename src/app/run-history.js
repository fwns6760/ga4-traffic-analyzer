export const RUN_INDEX_PATH = "/output/runs/latest.json";

const OUTPUT_PATH_MARKER = "/output/";

export function toPublicArtifactPath(value) {
  if (!value) {
    return null;
  }

  const normalized = String(value).trim().replaceAll("\\", "/");

  if (!normalized) {
    return null;
  }

  if (normalized.startsWith("/output/")) {
    return normalized;
  }

  const markerIndex = normalized.indexOf(OUTPUT_PATH_MARKER);
  if (markerIndex >= 0) {
    return normalized.slice(markerIndex);
  }

  if (normalized.startsWith("/")) {
    return normalized;
  }

  return `/${normalized.replace(/^\.?\//, "")}`;
}

export function buildRunHistoryViewModel(latestIndex, batchManifest) {
  if (!latestIndex) {
    return null;
  }

  const manifestJobs = new Map(
    Array.isArray(batchManifest?.jobs)
      ? batchManifest.jobs.map((job) => [job.jobId, job])
      : [],
  );
  const jobs = Array.isArray(latestIndex.jobs) ? latestIndex.jobs : [];

  return {
    batchId: latestIndex.batchId ?? batchManifest?.batchId ?? "latest-batch",
    generatedAt: latestIndex.generatedAt ?? batchManifest?.generatedAt ?? null,
    priority: latestIndex.priority ?? batchManifest?.priority ?? "Low",
    latestIndexUrl: RUN_INDEX_PATH,
    batchManifestUrl: toPublicArtifactPath(
      latestIndex.batchManifestPath ?? batchManifest?.batchManifestPath,
    ),
    jobs: jobs.map((job) => {
      const detail = manifestJobs.get(job.jobId) ?? {};

      return {
        jobId: job.jobId,
        kind: job.kind ?? detail.kind ?? "job",
        priority: job.priority ?? detail.priority ?? "Low",
        manifestUrl: toPublicArtifactPath(job.manifestPath ?? detail.manifestPath),
        request: detail.request ?? null,
        files: Array.isArray(detail.files)
          ? detail.files
              .map((file) => ({
                format: file.format,
                url: toPublicArtifactPath(file.path),
              }))
              .filter((file) => file.url)
          : [],
      };
    }),
  };
}
