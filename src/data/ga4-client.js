import { ACCESS_TOKEN_SCOPE, fetchGoogleAuthContext } from "./google-auth.js";
import { buildPeriods } from "./periods.js";

const DATA_API_BASE_URL = "https://analyticsdata.googleapis.com/v1beta";
const REQUEST_TIMEOUT_MS = 30_000;

const LOGICAL_DIMENSION_CANDIDATES = {
  landing_page: ["landingPage"],
  source_medium: ["sessionSourceMedium", "sessionManualSourceMedium"],
  device: ["deviceCategory"],
  country: ["country"],
  new_returning: ["newVsReturning"],
  campaign: ["sessionCampaignName", "sessionManualCampaignName"],
  default_channel_group: ["sessionDefaultChannelGroup", "sessionPrimaryChannelGroup"],
  content_group: ["contentGroup"],
  page_path: ["pagePath", "unifiedPagePathScreen"],
};

const NON_PAGE_FILTER_DIMENSIONS = new Set(["landingPage", "pagePath", "unifiedPagePathScreen"]);

const emptyMetrics = () => ({
  sessions: 0,
  users: 0,
  conversions: 0,
  cvr: 0,
});

const comparisonTemplate = () => ({
  day_over_day: emptyMetrics(),
  week_over_week: emptyMetrics(),
  year_over_year: emptyMetrics(),
});

const round = (value, digits = 4) => Number(value.toFixed(digits));

function buildRequestSignal() {
  return AbortSignal.timeout(REQUEST_TIMEOUT_MS);
}

function buildDimensionFilter(dimensionName) {
  if (!NON_PAGE_FILTER_DIMENSIONS.has(dimensionName)) {
    return undefined;
  }

  return {
    notExpression: {
      filter: {
        fieldName: dimensionName,
        stringFilter: {
          value: "(not set)",
        },
      },
    },
  };
}

async function fetchAccessToken(config) {
  return fetchGoogleAuthContext(config, {
    scope: ACCESS_TOKEN_SCOPE,
    fetchImpl: fetch,
  });
}

async function googleApiFetch(url, authContext, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${authContext.accessToken}`,
      "Content-Type": "application/json",
      ...(authContext.quotaProject
        ? {
            "X-Goog-User-Project": authContext.quotaProject,
          }
        : {}),
      ...(options.headers ?? {}),
    },
    signal: buildRequestSignal(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GA4 API request failed: ${response.status} ${text}`);
  }

  return response.json();
}

async function getMetadata(propertyId, authContext) {
  return googleApiFetch(
    `${DATA_API_BASE_URL}/properties/${propertyId}/metadata`,
    authContext,
    { method: "GET" }
  );
}

function createMetadataResolver(metadata) {
  const dimensionEntries = metadata.dimensions ?? [];
  const metricEntries = metadata.metrics ?? [];

  function resolveApiName(entries, candidates, type, required = true) {
    for (const candidate of candidates) {
      const match = entries.find((entry) =>
        entry.apiName === candidate ||
        (entry.deprecatedApiNames ?? []).includes(candidate)
      );

      if (match) {
        return match.apiName;
      }
    }

    if (required) {
      throw new Error(`GA4 ${type} metadata is missing a supported API name for ${candidates.join(", ")}.`);
    }

    return null;
  }

  return {
    metric: (candidates, required = true) =>
      resolveApiName(metricEntries, candidates, "metric", required),
    dimension: (candidates, required = true) =>
      resolveApiName(dimensionEntries, candidates, "dimension", required),
  };
}

function buildDateRanges(periods) {
  return [
    {
      name: "current",
      startDate: periods.current.start,
      endDate: periods.current.end,
    },
    {
      name: "day_over_day",
      startDate: periods.day_over_day.start,
      endDate: periods.day_over_day.end,
    },
    {
      name: "week_over_week",
      startDate: periods.week_over_week.start,
      endDate: periods.week_over_week.end,
    },
    {
      name: "year_over_year",
      startDate: periods.year_over_year.start,
      endDate: periods.year_over_year.end,
    },
  ];
}

function buildMetricRequest(resolver) {
  const sessionsMetric = resolver.metric(["sessions"]);
  const usersMetric = resolver.metric(["totalUsers", "activeUsers"]);
  // keyEvents is the current GA4 name for conversion-style metrics; conversions is the deprecated alias.
  const conversionsMetric = resolver.metric(["keyEvents", "conversions"]);

  return {
    sessionsMetric,
    usersMetric,
    conversionsMetric,
    metrics: [
      { name: sessionsMetric },
      { name: usersMetric },
      { name: conversionsMetric },
    ],
  };
}

async function runReport(propertyId, authContext, request) {
  return googleApiFetch(
    `${DATA_API_BASE_URL}/properties/${propertyId}:runReport`,
    authContext,
    {
      method: "POST",
      body: JSON.stringify(request),
    }
  );
}

function parseMetricValues(row, response, metricRequest) {
  const headerIndex = Object.fromEntries(
    (response.metricHeaders ?? []).map((header, index) => [header.name, index])
  );

  const sessions = Number(row.metricValues?.[headerIndex[metricRequest.sessionsMetric]]?.value ?? 0);
  const users = Number(row.metricValues?.[headerIndex[metricRequest.usersMetric]]?.value ?? 0);
  const conversions = Number(row.metricValues?.[headerIndex[metricRequest.conversionsMetric]]?.value ?? 0);

  return {
    sessions,
    users,
    conversions,
    cvr: sessions > 0 ? round(conversions / sessions) : 0,
  };
}

function createSegmentAccumulator(label, key) {
  return {
    key,
    label,
    current: emptyMetrics(),
    previous: comparisonTemplate(),
  };
}

function dimensionValueMap(row, response) {
  return Object.fromEntries(
    (response.dimensionHeaders ?? []).map((header, index) => [
      header.name,
      row.dimensionValues?.[index]?.value ?? "",
    ])
  );
}

function normalizeSegmentResponse(response, responseOptions, metricRequest) {
  const segments = new Map();
  const primaryDimension = responseOptions.primaryDimension;

  for (const row of response.rows ?? []) {
    const dimensions = dimensionValueMap(row, response);
    const primaryValue = dimensions[primaryDimension];

    if (!primaryValue || primaryValue === "(not set)") {
      continue;
    }

    const rangeName = dimensions.dateRange;
    const metrics = parseMetricValues(row, response, metricRequest);
    const label = responseOptions.labelFor(primaryValue);
    const segment = segments.get(primaryValue) ?? createSegmentAccumulator(label, primaryValue);

    if (rangeName === "current") {
      segment.current = metrics;
    } else if (segment.previous[rangeName]) {
      segment.previous[rangeName] = metrics;
    }

    if (responseOptions.applyExtras) {
      responseOptions.applyExtras(segment, dimensions, metrics, rangeName);
    }

    segments.set(primaryValue, segment);
  }

  return [...segments.values()];
}

function normalizeSummaryResponse(response, metricRequest) {
  const summary = {
    current: emptyMetrics(),
    previous: comparisonTemplate(),
  };

  for (const row of response.rows ?? []) {
    const dimensions = dimensionValueMap(row, response);
    const metrics = parseMetricValues(row, response, metricRequest);

    if (dimensions.dateRange === "current") {
      summary.current = metrics;
    } else if (summary.previous[dimensions.dateRange]) {
      summary.previous[dimensions.dateRange] = metrics;
    }
  }

  return summary;
}

function deriveDirectory(pathname) {
  if (!pathname.startsWith("/")) {
    return pathname;
  }

  const segments = pathname.split("/").filter(Boolean);
  return segments.length > 0 ? `/${segments[0]}` : "/";
}

function addMetricSets(left, right) {
  const sessions = (left.sessions ?? 0) + (right.sessions ?? 0);
  const users = (left.users ?? 0) + (right.users ?? 0);
  const conversions = (left.conversions ?? 0) + (right.conversions ?? 0);

  return {
    sessions,
    users,
    conversions,
    cvr: sessions > 0 ? round(conversions / sessions) : 0,
  };
}

function deriveDirectorySegments(pagePathSegments) {
  const directories = new Map();

  for (const segment of pagePathSegments) {
    const directory = deriveDirectory(segment.key);
    const current = directories.get(directory) ?? createSegmentAccumulator(directory, directory);

    current.current = addMetricSets(current.current, segment.current);
    for (const window of Object.keys(current.previous)) {
      current.previous[window] = addMetricSets(
        current.previous[window],
        segment.previous[window]
      );
    }

    directories.set(directory, current);
  }

  return [...directories.values()];
}

function cloneSegments(segments) {
  return structuredClone(segments);
}

function buildPagePathResponseOptions(pagePathDimension, contentGroupDimension) {
  return {
    primaryDimension: pagePathDimension,
    labelFor: (value) => value,
    applyExtras: (segment, dimensions, metrics, rangeName) => {
      const contentGroup = contentGroupDimension ? dimensions[contentGroupDimension] : "";

      if (contentGroup && rangeName === "current") {
        const currentLeaderSessions = segment.__contentGroupLeaderSessions ?? -1;
        if (metrics.sessions > currentLeaderSessions) {
          segment.articleGroup = contentGroup;
          segment.__contentGroupLeaderSessions = metrics.sessions;
        }
      }

      if (!segment.directory) {
        segment.directory = deriveDirectory(segment.key);
      }
    },
  };
}

function stripInternalFields(segments) {
  return segments.map((segment) => {
    const normalized = { ...segment };
    delete normalized.__contentGroupLeaderSessions;
    return normalized;
  });
}

async function fetchOptionalReport(propertyId, authContext, requests) {
  for (const request of requests) {
    try {
      return await runReport(propertyId, authContext, request);
    } catch (error) {
      if (request === requests[requests.length - 1]) {
        throw error;
      }
    }
  }

  return { rows: [] };
}

function baseReportRequest(dateRanges, metrics, dimensions = [], extras = {}) {
  return {
    dateRanges,
    metrics,
    dimensions: dimensions.map((name) => ({ name })),
    keepEmptyRows: false,
    orderBys: [{ metric: { metricName: metrics[0].name }, desc: true }],
    ...extras,
  };
}

export async function loadGa4Dataset({ config, request }) {
  const authContext = await fetchAccessToken(config);
  const metadata = await getMetadata(config.propertyId, authContext);
  const resolver = createMetadataResolver(metadata);
  const metricRequest = buildMetricRequest(resolver);
  const periods = buildPeriods(request);
  const dateRanges = buildDateRanges(periods);

  const dimensionNames = {
    landing_page: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.landing_page),
    source_medium: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.source_medium),
    device: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.device),
    country: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.country),
    new_returning: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.new_returning),
    campaign: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.campaign),
    default_channel_group: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.default_channel_group),
    content_group: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.content_group),
    page_path: resolver.dimension(LOGICAL_DIMENSION_CANDIDATES.page_path),
  };

  const summaryResponse = await runReport(
    config.propertyId,
    authContext,
    baseReportRequest(dateRanges, metricRequest.metrics, [], { limit: 100 })
  );

  const dimensionResponses = {};
  for (const [dimensionKey, dimensionName] of Object.entries(dimensionNames)) {
    if (dimensionKey === "page_path") {
      continue;
    }

    dimensionResponses[dimensionKey] = await runReport(
      config.propertyId,
      authContext,
      baseReportRequest(dateRanges, metricRequest.metrics, [dimensionName], {
        dimensionFilter: buildDimensionFilter(dimensionName),
        limit: 250,
      })
    );
  }

  const pagePathResponse = await fetchOptionalReport(config.propertyId, authContext, [
    baseReportRequest(
      dateRanges,
      metricRequest.metrics,
      [dimensionNames.page_path, dimensionNames.content_group],
      {
        dimensionFilter: buildDimensionFilter(dimensionNames.page_path),
        limit: 2500,
      }
    ),
    baseReportRequest(dateRanges, metricRequest.metrics, [dimensionNames.page_path], {
      dimensionFilter: buildDimensionFilter(dimensionNames.page_path),
      limit: 2500,
    }),
  ]);

  const summary = normalizeSummaryResponse(summaryResponse, metricRequest);
  const dimensions = Object.fromEntries(
    Object.entries(dimensionResponses).map(([dimensionKey, response]) => [
      dimensionKey,
      normalizeSegmentResponse(
        response,
        {
          primaryDimension: dimensionNames[dimensionKey],
          labelFor: (value) => value,
        },
        metricRequest
      ),
    ])
  );

  const pagePathSegments = stripInternalFields(
    normalizeSegmentResponse(
      pagePathResponse,
      buildPagePathResponseOptions(dimensionNames.page_path, dimensionNames.content_group),
      metricRequest
    )
  );

  return {
    meta: {
      source: "ga4",
      propertyId: config.propertyId,
      generatedAt: new Date().toISOString(),
      periods,
    },
    summary,
    dimensions,
    granularities: {
      page_path: pagePathSegments,
      article_group: cloneSegments(dimensions.content_group ?? []),
      directory: deriveDirectorySegments(pagePathSegments),
    },
  };
}
