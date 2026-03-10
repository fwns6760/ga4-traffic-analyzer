export const METRICS = ["sessions", "users", "conversions", "cvr"];
export const COMPARISON_WINDOWS = [
  "day_over_day",
  "week_over_week",
  "year_over_year",
];

export const WINDOW_LABELS = {
  day_over_day: "前日比",
  week_over_week: "前週比",
  year_over_year: "前年比",
};

export const DIMENSION_LABELS = {
  landing_page: "ランディングページ",
  source_medium: "参照元 / メディア",
  device: "デバイス",
  country: "国",
  new_returning: "新規 / リピーター",
  campaign: "キャンペーン",
  default_channel_group: "デフォルトチャネルグループ",
  content_group: "コンテンツグループ",
};

export const GRANULARITY_LABELS = {
  page_path: "ページパス",
  article_group: "記事グループ",
  directory: "ディレクトリ",
};

const HYPOTHESIS_GROUPS = {
  acquisition: {
    title: "流入構成の変化が大きく出ています",
    detail:
      "流入系のディメンションで下落幅が大きく、チャネル配分やキャンペーン配信の問題が疑われます。",
    nextChecks: [
      "参照元 / メディアのタグ付け変更とキャンペーン配信状況を確認する。",
      "対象期間の自然検索露出と広告配信状況を確認する。",
      "デフォルトチャネルグループの分類変更がないか確認する。",
    ],
  },
  content: {
    title: "重要ページの流入が落ちています",
    detail:
      "ランディングページとコンテンツグループから、流入入口ページや重要ページに下落が集中しています。",
    nextChecks: [
      "下落した URL でインデックス、公開、リダイレクト、テンプレート異常がないか確認する。",
      "影響ディレクトリと記事グループで共通のデプロイやメタデータ変更がないか比較する。",
      "下落上位ページの内部リンクとページ更新内容を確認する。",
    ],
  },
  device: {
    title: "特定デバイスで利用障害が出ている可能性があります",
    detail:
      "あるデバイス区分に下落が偏っており、UX や表示不具合の可能性があります。",
    nextChecks: [
      "下落が大きいデバイスで対象ページを実機確認する。",
      "最近のフロント変更、Core Web Vitals、計測カバレッジをデバイス別に確認する。",
      "対象デバイスでフォームと CTA イベントが発火しているか確認する。",
    ],
  },
  geo: {
    title: "特定の国や地域に下落が集中しています",
    detail:
      "国別の変化が下落の大きな要因であり、市場要因やローカライズの問題が疑われます。",
    nextChecks: [
      "地域別キャンペーン、ジオターゲティング、言語ルーティングを確認する。",
      "対象国でのサーバエラー、遅延、同意設定変更を確認する。",
      "対象市場のローカライズ内容とリダイレクトを確認する。",
    ],
  },
  retention: {
    title: "新規 / リピーターの構成が崩れています",
    detail:
      "新規とリピーターの比率が大きく変わっており、集客や再訪施策の変化が疑われます。",
    nextChecks: [
      "CRM、メール、リマーケティング配信を前期間と比較する。",
      "再訪に影響する商品、価格、コンテンツ変更を確認する。",
      "オーディエンス定義とリマーケティング対象期間を確認する。",
    ],
  },
  general: {
    title: "複数セグメントで同時に下落しています",
    detail:
      "複数の切り口で同時に下落しているため、まずは共通要因の大きいものから確認する必要があります。",
    nextChecks: [
      "まずは下落量の大きい URL とチャネルから確認し、その後デバイスと国を確認する。",
      "需要要因と決めつける前に計測の健全性を確認する。",
      "影響期間とデプロイ時系列を照合する。",
    ],
  },
};

const DIMENSION_GROUP_MAP = {
  landing_page: "content",
  source_medium: "acquisition",
  device: "device",
  country: "geo",
  new_returning: "retention",
  campaign: "acquisition",
  default_channel_group: "acquisition",
  content_group: "content",
};

const URL_REDACTION_MARKER = "[redacted]";

function safeNumber(value) {
  return Number.isFinite(value) ? value : 0;
}

function computeChange(currentValue, previousValue) {
  const current = safeNumber(currentValue);
  const previous = safeNumber(previousValue);

  if (previous === 0) {
    return current > 0 ? 1 : 0;
  }

  return (current - previous) / previous;
}

function computeMetricSet(currentMetrics = {}, previousMetrics = {}) {
  return METRICS.reduce((result, metric) => {
    const currentValue = safeNumber(currentMetrics[metric]);
    const previousValue = safeNumber(previousMetrics[metric]);

    result[metric] = {
      current: currentValue,
      previous: previousValue,
      change: computeChange(currentValue, previousValue),
    };

    return result;
  }, {});
}

function sanitizeValue(value) {
  if (!value) {
    return "";
  }

  const normalized = String(value);

  if (normalized.includes("@")) {
    return URL_REDACTION_MARKER;
  }

  if (normalized.startsWith("/")) {
    return normalized.split("?")[0].split("#")[0];
  }

  return normalized;
}

function thresholdTriggered(metricSet, selectedMetrics = METRICS) {
  return selectedMetrics.some((metric) => metricSet[metric].change <= -0.5);
}

function createSummary(dataset, comparisonWindow, selectedMetrics = METRICS) {
  const metrics = computeMetricSet(
    dataset.summary.current,
    dataset.summary.previous[comparisonWindow]
  );

  return {
    metrics,
    triggered: thresholdTriggered(metrics, selectedMetrics),
    triggeredMetrics: selectedMetrics.filter(
      (metric) => metrics[metric].change <= -0.5
    ),
  };
}

function createSegmentView(segment, comparisonWindow, dimensionKey, selectedMetrics = METRICS) {
  const previousMetrics = segment.previous[comparisonWindow];
  const metrics = computeMetricSet(segment.current, previousMetrics);
  const sessionLoss = Math.max(0, safeNumber(previousMetrics.sessions) - safeNumber(segment.current.sessions));

  return {
    key: sanitizeValue(segment.key),
    label: sanitizeValue(segment.label),
    dimensionKey,
    metrics,
    sessionLoss,
    dropCandidate: thresholdTriggered(metrics, selectedMetrics),
    articleGroup: sanitizeValue(segment.articleGroup),
    directory: sanitizeValue(segment.directory),
    drivers: Array.isArray(segment.drivers)
      ? segment.drivers.map((value) => sanitizeValue(value))
      : [],
  };
}

function createDimensionInsights(dataset, comparisonWindow, selectedMetrics = METRICS) {
  return Object.entries(dataset.dimensions).map(([dimensionKey, segments]) => {
    const normalizedSegments = segments
      .map((segment) =>
        createSegmentView(segment, comparisonWindow, dimensionKey, selectedMetrics)
      )
      .sort((left, right) => right.sessionLoss - left.sessionLoss);

    const significantSegments = normalizedSegments.filter(
      (segment) => segment.dropCandidate
    );

    return {
      key: dimensionKey,
      label: DIMENSION_LABELS[dimensionKey] ?? dimensionKey,
      topSegments: normalizedSegments.slice(0, 3),
      primarySegment: significantSegments[0] ?? normalizedSegments[0] ?? null,
      totalSessionLoss: significantSegments.reduce(
        (sum, segment) => sum + segment.sessionLoss,
        0
      ),
      status:
        significantSegments.length > 0
          ? "critical"
          : normalizedSegments.length > 0
            ? "watch"
            : "stable",
    };
  });
}

function createDroppedUrls(dataset, comparisonWindow, dimensionInsights, selectedMetrics = METRICS) {
  const pagePathSegments = (dataset.granularities.page_path ?? [])
    .map((segment) =>
      createSegmentView(segment, comparisonWindow, "page_path", selectedMetrics)
    )
    .filter((segment) => segment.dropCandidate)
    .sort((left, right) => right.sessionLoss - left.sessionLoss)
    .slice(0, 5);

  const topDrivers = dimensionInsights
    .filter((insight) => insight.primarySegment)
    .slice(0, 3)
    .map((insight) => `${insight.label}: ${insight.primarySegment.label}`);

  return pagePathSegments.map((segment, index) => ({
    rank: index + 1,
    pagePath: segment.label,
    articleGroup: segment.articleGroup || "未分類",
    directory: segment.directory || "/",
    priority: segment.metrics.sessions.change <= -0.6 ? "High" : "Medium",
    sessions: segment.metrics.sessions,
    users: segment.metrics.users,
    conversions: segment.metrics.conversions,
    cvr: segment.metrics.cvr,
    drivers: segment.drivers.length > 0 ? segment.drivers : topDrivers,
  }));
}

function buildHypothesisGroups(dimensionInsights) {
  const grouped = new Map();

  for (const insight of dimensionInsights) {
    const primarySegment = insight.primarySegment;

    if (!primarySegment || primarySegment.sessionLoss === 0) {
      continue;
    }

    const groupKey = DIMENSION_GROUP_MAP[insight.key] ?? "general";
    const currentGroup = grouped.get(groupKey) ?? {
      key: groupKey,
      loss: 0,
      evidence: [],
    };

    currentGroup.loss += primarySegment.sessionLoss;
    currentGroup.evidence.push({
      dimension: insight.label,
      segment: primarySegment.label,
      sessionsChange: primarySegment.metrics.sessions.change,
      conversionsChange: primarySegment.metrics.conversions.change,
    });

    grouped.set(groupKey, currentGroup);
  }

  return [...grouped.values()].sort((left, right) => right.loss - left.loss);
}

function createHypotheses(dimensionInsights, overallPriority) {
  return buildHypothesisGroups(dimensionInsights)
    .slice(0, 3)
    .map((group) => {
      const template = HYPOTHESIS_GROUPS[group.key] ?? HYPOTHESIS_GROUPS.general;

      return {
        key: group.key,
        title: template.title,
        detail: template.detail,
        priority: overallPriority,
        evidence: group.evidence.slice(0, 3),
        nextChecks: template.nextChecks,
      };
    });
}

function createNextChecks(hypotheses, topDroppedUrls) {
  const checks = hypotheses.flatMap((hypothesis) => hypothesis.nextChecks);
  const urlChecks = topDroppedUrls.slice(0, 2).map(
    (url) =>
      `${url.pagePath} と共通ドライバー（${url.drivers.join("、")}）について、コンテンツ、テンプレート、流入カバレッジの変更を確認する。`
  );

  return [...new Set([...checks, ...urlChecks])].slice(0, 6);
}

function resolvePriority(summary, dimensionInsights) {
  const sessionsDrop = summary.metrics.sessions.change;
  const conversionsDrop = summary.metrics.conversions.change;
  const criticalDimensions = dimensionInsights.filter(
    (insight) => insight.status === "critical"
  ).length;

  if (sessionsDrop <= -0.5 || conversionsDrop <= -0.5 || criticalDimensions >= 3) {
    return "High";
  }

  if (sessionsDrop <= -0.25 || conversionsDrop <= -0.25 || criticalDimensions >= 2) {
    return "Medium";
  }

  return "Low";
}

function createAnomalyCards(summary, selectedMetrics = METRICS) {
  return selectedMetrics.map((metric) => ({
    metric,
    ...summary.metrics[metric],
    state: summary.metrics[metric].change <= -0.5 ? "critical" : "watch",
  }));
}

function createWeeklyHighlights(dimensionInsights) {
  return dimensionInsights
    .filter((insight) => insight.primarySegment)
    .sort((left, right) => right.totalSessionLoss - left.totalSessionLoss)
    .slice(0, 4)
    .map((insight) => ({
      dimension: insight.label,
      segment: insight.primarySegment.label,
      sessionsChange: insight.primarySegment.metrics.sessions.change,
      sessionLoss: insight.primarySegment.sessionLoss,
    }));
}

export function createTrafficDropReport({
  dataset,
  comparisonWindow = "day_over_day",
  metrics = METRICS,
} = {}) {
  if (!dataset) {
    throw new Error("A dataset is required to build the report.");
  }

  if (!COMPARISON_WINDOWS.includes(comparisonWindow)) {
    throw new Error(`Unsupported comparison window: ${comparisonWindow}`);
  }

  const summary = createSummary(dataset, comparisonWindow, metrics);
  const dimensionInsights = createDimensionInsights(dataset, comparisonWindow, metrics);
  const priority = resolvePriority(summary, dimensionInsights);
  const topDroppedUrls = createDroppedUrls(
    dataset,
    comparisonWindow,
    dimensionInsights,
    metrics
  );
  const hypotheses = createHypotheses(dimensionInsights, priority);
  const nextChecks = createNextChecks(hypotheses, topDroppedUrls);

  return {
    meta: dataset.meta,
    comparisonWindow,
    comparisonLabel: WINDOW_LABELS[comparisonWindow],
    selectedMetrics: metrics,
    summary,
    anomalyCards: createAnomalyCards(summary, metrics),
    priority,
    dimensionInsights,
    biggestDimensionChanges: createWeeklyHighlights(dimensionInsights),
    topDroppedUrls,
    hypotheses,
    nextChecks,
  };
}
