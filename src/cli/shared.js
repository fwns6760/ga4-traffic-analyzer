import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

import { createDatasetRequest } from "../data/request.js";
import { loadDataset } from "../data/source.js";
import { createTrafficDropReport } from "../diagnosis/report.js";

export function parseArgs(argv) {
  return argv.reduce((result, token, index) => {
    if (token === "-h") {
      result.help = true;
      return result;
    }

    if (!token.startsWith("--")) {
      return result;
    }

    const [rawKey, inlineValue] = token.slice(2).split("=");
    const nextToken = argv[index + 1];
    const hasValue = inlineValue !== undefined || (nextToken && !nextToken.startsWith("--"));

    result[rawKey] = inlineValue ?? (hasValue ? nextToken : true);
    return result;
  }, {});
}

export function isHelpRequested(args) {
  return Boolean(args.help);
}

export function formatCliHelp({
  command,
  summary,
  defaultComparisonWindow,
  formats,
}) {
  return `${summary}

Usage:
  ${command} [options]

Options:
  --source <mock|ga4>         Data source. Defaults to mock.
  --comparison <window>       Comparison window. Defaults to ${defaultComparisonWindow}.
  --start <YYYY-MM-DD>        Start date for the current period.
  --end <YYYY-MM-DD>          End date for the current period.
  --metrics <csv>             Metric subset. Supported: sessions,users,conversions,cvr
  --format <${formats.join("|")}>       Output format.
  --output <path>             Write output to a file instead of stdout.
  --help, -h                  Show this help text.

Examples:
  ${command} --source mock --comparison ${defaultComparisonWindow} --format ${formats[0]}
  ${command} --source mock --start 2026-03-03 --end 2026-03-09 --metrics sessions,conversions
`;
}

export function resolveFormat(value, allowedFormats, fallback) {
  const candidate = value ?? fallback;

  if (!allowedFormats.includes(candidate)) {
    throw new Error(
      `Unsupported format "${candidate}". Expected one of: ${allowedFormats.join(", ")}`
    );
  }

  return candidate;
}

export async function buildReportFromArgs(
  argv,
  { defaultComparisonWindow, defaultSource = "mock" }
) {
  const args = parseArgs(argv);
  const source = args.source ?? defaultSource;
  const request = createDatasetRequest({
    comparisonWindow: args.comparison ?? args.window,
    fallbackComparisonWindow: defaultComparisonWindow,
    metrics: args.metrics,
    startDate: args.start,
    endDate: args.end,
    source,
  });
  const dataset = await loadDataset({ source, request });
  const report = createTrafficDropReport({
    dataset,
    comparisonWindow: request.comparisonWindow,
    metrics: request.metrics,
  });

  return {
    args,
    report,
    comparisonWindow: request.comparisonWindow,
    request,
    source,
  };
}

export async function emitOutput(contents, outputPath) {
  if (outputPath) {
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, contents, "utf8");
    return;
  }

  process.stdout.write(`${contents}\n`);
}
