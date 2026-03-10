import { getBrowserAppState } from "../lib/browser-data.js";
import { DIMENSION_LABELS, WINDOW_LABELS } from "../diagnosis/report.js";
import {
  LIVE_ANALYSIS_SUMMARY_PATH,
  LIVE_ANALYSIS_REPORT_PATHS,
  buildLiveAnalysisAppState,
} from "./live-analysis.js";
import {
  RUN_INDEX_PATH,
  buildRunHistoryViewModel,
  toPublicArtifactPath,
} from "./run-history.js";

const METRIC_LABELS = {
  sessions: "セッション",
  users: "ユーザー",
  conversions: "コンバージョン",
  cvr: "CVR"
};

const JOB_KIND_LABELS = {
  diagnose: "トラフィック低下診断",
  "weekly-summary": "週次サマリー"
};

const ARTIFACT_LABELS = {
  markdown: "Markdown",
  slack: "Slack 文面",
  csv: "CSV",
  json: "JSON",
  manifest: "マニフェスト"
};

const PRIORITY_LABELS = {
  High: "高",
  Medium: "中",
  Low: "低"
};

const STATIC_TEXT_MAP = {
  "Day over day": "前日比",
  "Week over week": "前週比",
  "Year over year": "前年比",
  "Landing Page": "ランディングページ",
  "Source / Medium": "参照元 / メディア",
  Device: "デバイス",
  Country: "国",
  "New / Returning": "新規 / リピーター",
  Campaign: "キャンペーン",
  "Default Channel Group": "デフォルトチャネルグループ",
  "Content Group": "コンテンツグループ",
  "Acquisition mix dropped sharply": "流入構成の変化が大きく出ています",
  "Acquisition-facing dimensions show the largest declines, suggesting a channel or campaign distribution issue.": "流入系のディメンションで下落幅が大きく、チャネル配分やキャンペーン配信の問題が疑われます。",
  "High-intent content lost entry traffic": "重要ページの流入が落ちています",
  "Landing pages and content groups point to a concentrated decline on entry content and high-value pages.": "ランディングページとコンテンツグループから、流入入口ページや重要ページに下落が集中しています。",
  "Device-specific friction is likely suppressing sessions": "特定デバイスで利用障害が出ている可能性があります",
  "One device category carries a disproportionate share of the traffic loss, which often indicates UX or rendering issues.": "あるデバイス区分に下落が偏っており、UX や表示不具合の可能性があります。",
  "The drop is concentrated in specific geographies": "特定の国や地域に下落が集中しています",
  "Country-level shifts are driving a large share of the decline, which may indicate market or localization issues.": "国別の変化が下落の大きな要因であり、市場要因やローカライズの問題が疑われます。",
  "Audience mix shifted away from the usual returning balance": "新規 / リピーターの構成が崩れています",
  "New versus returning behavior changed materially, which may point to acquisition or retention cadence changes.": "新規とリピーターの比率が大きく変わっており、集客や再訪施策の変化が疑われます。",
  "Multiple segments declined at the same time": "複数セグメントで同時に下落しています",
  "The drop spans more than one lens, so the first pass should focus on the largest shared drivers.": "複数の切り口で同時に下落しているため、まずは共通要因の大きいものから確認する必要があります。",
  "Check source / medium tagging changes and campaign launch status.": "参照元 / メディアのタグ付け変更とキャンペーン配信状況を確認する。",
  "Confirm search visibility and paid delivery for the affected date range.": "対象期間の自然検索露出と広告配信状況を確認する。",
  "Review default channel group mapping for sudden classification changes.": "デフォルトチャネルグループの分類変更がないか確認する。",
  "Inspect the dropped URLs for indexing, publishing, redirect, or template issues.": "下落した URL でインデックス、公開、リダイレクト、テンプレート異常がないか確認する。",
  "Compare affected directories and article groups for shared deploys or metadata changes.": "影響ディレクトリと記事グループで共通のデプロイやメタデータ変更がないか比較する。",
  "Verify internal linking and on-page changes on the top lost pages.": "下落上位ページの内部リンクとページ更新内容を確認する。",
  "Test the affected pages on the top dropping device categories.": "下落が大きいデバイスで対象ページを実機確認する。",
  "Review recent front-end changes, Core Web Vitals, and tracking coverage by device.": "最近のフロント変更、Core Web Vitals、計測カバレッジをデバイス別に確認する。",
  "Confirm form and CTA events still fire on the affected devices.": "対象デバイスでフォームと CTA イベントが発火しているか確認する。",
  "Check region-specific campaigns, geo targeting, and language routing.": "地域別キャンペーン、ジオターゲティング、言語ルーティングを確認する。",
  "Review server errors, latency, or consent changes in the affected countries.": "対象国でのサーバエラー、遅延、同意設定変更を確認する。",
  "Validate localized content and redirects for impacted markets.": "対象市場のローカライズ内容とリダイレクトを確認する。",
  "Compare CRM, newsletter, and remarketing sends against the prior period.": "CRM、メール、リマーケティング配信を前期間と比較する。",
  "Review recent product, pricing, or content changes that affect return visits.": "再訪に影響する商品、価格、コンテンツ変更を確認する。",
  "Validate audience definitions and remarketing eligibility windows.": "オーディエンス定義とリマーケティング対象期間を確認する。",
  "Start with the highest-loss URLs and channels, then move into device and country checks.": "まずは下落量の大きい URL とチャネルから確認し、その後デバイスと国を確認する。",
  "Verify analytics collection health before treating the drop as purely demand-side.": "需要要因と決めつける前に計測の健全性を確認する。",
  "Compare the deployment timeline with the affected date range.": "影響期間とデプロイ時系列を照合する。",
  Unassigned: "未分類",
  Unavailable: "取得不可",
  Unknown: "不明",
  none: "なし"
};

const state = {
  comparisonWindow: "day_over_day",
  activeDimension: null,
  dataMode: "mock",
  liveAnalysis: {
    status: "loading",
    reports: {}
  },
  runHistory: {
    status: "loading",
    viewModel: null
  }
};

const formatNumber = (value, digits = 0) =>
  new Intl.NumberFormat("ja-JP", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(value);

const formatMetric = (metric, value) => {
  if (metric === "cvr") {
    return `${formatNumber(value * 100, 2)}%`;
  }

  return formatNumber(value);
};

const formatPercent = (value) => {
  const formatted = formatNumber(Math.abs(value) * 100, 1);
  return `${value > 0 ? "+" : value < 0 ? "-" : ""}${formatted}%`;
};

const formatDateTime = (value) => {
  if (!value) {
    return "取得不可";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ja-JP", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(parsed);
};

const humanizeKey = (value) =>
  String(value ?? "")
    .replaceAll(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const translateStaticText = (value) => {
  const normalized = String(value ?? "");
  return STATIC_TEXT_MAP[normalized] ?? normalized;
};

const localizePriority = (value) => PRIORITY_LABELS[value] ?? value;

const localizeComparisonLabel = (key, fallback = "") =>
  WINDOW_LABELS[key] ?? translateStaticText(fallback) ?? fallback;

const localizeDimensionLabel = (key, fallback = "") =>
  DIMENSION_LABELS[key] ?? translateStaticText(fallback) ?? fallback;

const localizeSourceLabel = (value) => {
  if (value === "ga4" || value === "live") {
    return "live GA4";
  }

  if (value === "mock") {
    return "モック";
  }

  if (value === "mixed") {
    return "混在";
  }

  if (value === "unknown") {
    return "不明";
  }

  return translateStaticText(humanizeKey(value));
};

const translateDriver = (value) => {
  const normalized = String(value ?? "");
  const separatorIndex = normalized.indexOf(": ");

  if (separatorIndex === -1) {
    return translateStaticText(normalized);
  }

  const label = normalized.slice(0, separatorIndex);
  const detail = normalized.slice(separatorIndex + 2);
  return `${translateStaticText(label)}: ${detail}`;
};

const translateNextCheck = (value) => {
  const normalized = translateStaticText(value);
  const dynamicUrlCheck = /^Review (.+) and its shared drivers \((.+)\) for changes in content, templates, or channel coverage\.$/.exec(String(value ?? ""));

  if (dynamicUrlCheck) {
    return `${dynamicUrlCheck[1]} と共通ドライバー（${translateDriver(dynamicUrlCheck[2])}）について、コンテンツ、テンプレート、流入カバレッジの変更を確認する。`;
  }

  return normalized;
};

const deltaClass = (value) => (value <= -0.5 ? "delta-negative" : value > 0 ? "delta-positive" : "");

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const getMockAppState = (comparisonWindow) => ({
  ...getBrowserAppState(comparisonWindow),
  comparisonWindow,
  dataSource: {
    kind: "mock",
    label: "モック表示",
    shortLabel: "モック",
    detail: "静的なブラウザ用データ",
    summaryUrl: null,
  },
});

const getActiveAppState = () => {
  if (state.dataMode === "live") {
    const liveAppState = buildLiveAnalysisAppState(state.liveAnalysis.reports, state.comparisonWindow);

    if (liveAppState) {
      state.comparisonWindow = liveAppState.comparisonWindow;
      return liveAppState;
    }
  }

  return getMockAppState(state.comparisonWindow);
};

const setActiveNavLink = (hash = window.location.hash || "#overview") => {
  const normalizedHash = hash.startsWith("#") ? hash : `#${hash}`;

  document.querySelectorAll("[data-nav-link]").forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === normalizedHash);
  });
};

const renderHero = (appState) => {
  const { report } = appState;
  const current = report.meta.periods.current;
  const previous = report.meta.periods[report.comparisonWindow];

  document.querySelector("#hero-meta").innerHTML = `
    <div>
      <p class="eyebrow meta-label">表示</p>
      <div class="meta-value">${escapeHtml(appState.dataSource.shortLabel)}</div>
    </div>
    <div>
      <p class="eyebrow meta-label">プロパティ</p>
      <div class="meta-value">${escapeHtml(report.meta.propertyId)}</div>
    </div>
    <div>
      <p class="eyebrow meta-label">現在期間</p>
      <div class="meta-value">${escapeHtml(current.start)} 〜 ${escapeHtml(current.end)}</div>
    </div>
    <div>
      <p class="eyebrow meta-label">${escapeHtml(localizeComparisonLabel(report.comparisonWindow, report.comparisonLabel))}</p>
      <div class="meta-value">${escapeHtml(previous.start)} 〜 ${escapeHtml(previous.end)}</div>
    </div>
    <div>
      <p class="eyebrow meta-label">生成時刻</p>
      <div class="meta-value">${escapeHtml(appState.generatedAt)}</div>
    </div>
  `;
};

const renderSourceControls = (appState) => {
  const liveReady = state.liveAnalysis.status === "ready";
  const sourceButtons = [
    { key: "live", label: "最新 live GA4", available: liveReady },
    { key: "mock", label: "モック表示", available: true },
  ];

  document.querySelector("#source-switcher").innerHTML = sourceButtons
    .filter((item) => item.available)
    .map((item) => `
      <button
        type="button"
        class="switch-button ${state.dataMode === item.key ? "is-active" : ""}"
        data-source-mode="${escapeHtml(item.key)}"
      >
        ${escapeHtml(item.label)}
      </button>
    `)
    .join("");

  const liveSummaryLink = liveReady
    ? `
      <a class="artifact-link" href="${escapeHtml(LIVE_ANALYSIS_SUMMARY_PATH)}" target="_blank" rel="noreferrer">
        分析サマリー
      </a>
    `
    : "";
  const rerunCommand = appState.dataSource.kind === "live"
    ? "./scripts/run_scheduled_jobs.sh --source ga4"
    : "./scripts/run_scheduled_jobs.sh --source mock";

  const availableWindows = appState.comparisonWindows
    .filter((window) => window.available ?? true)
    .map((window) => localizeComparisonLabel(window.key, window.label))
    .join("、");

  document.querySelector("#source-status").innerHTML = `
    <div class="source-status-card ${escapeHtml(appState.dataSource.kind)}">
      <div>
        <p class="eyebrow">現在の表示</p>
        <div class="source-status-title">
          <span class="source-pill ${escapeHtml(appState.dataSource.kind)}">${escapeHtml(appState.dataSource.shortLabel)}</span>
          <strong>${escapeHtml(appState.dataSource.detail)}</strong>
        </div>
        <p class="hero-text source-note">
          ${appState.dataSource.kind === "live"
            ? `保存済みの live GA4 成果物を表示しています。利用可能な比較軸: ${escapeHtml(availableWindows || "なし")}。`
            : "UI 確認用のモックデータを表示しています。"}
        </p>
        <div class="source-command">
          <span class="table-label">CLI で再実行</span>
          <code>${escapeHtml(rerunCommand)}</code>
        </div>
      </div>
      <div class="artifact-links">
        ${liveSummaryLink}
      </div>
    </div>
  `;
};

const renderComparisonControls = (appState) => {
  document.querySelector("#comparison-switcher").innerHTML = appState.comparisonWindows
    .map(
      (window) => `
        <button
          type="button"
          class="switch-button ${window.key === state.comparisonWindow ? "is-active" : ""} ${(window.available ?? true) ? "" : "is-disabled"}"
          data-comparison="${escapeHtml(window.key)}"
          ${(window.available ?? true) ? "" : "disabled"}
        >
          ${escapeHtml(localizeComparisonLabel(window.key, window.label))}
        </button>
      `
    )
    .join("");

  const periods = appState.report.meta.periods;
  document.querySelector("#period-strip").innerHTML = appState.comparisonWindows
    .map((window) => {
      const period = periods[window.key];
      return `
        <article class="period-card">
          <p class="eyebrow">${escapeHtml(localizeComparisonLabel(window.key, window.label))}</p>
          <strong>${escapeHtml(period.start)}</strong>
          <div class="table-label">${escapeHtml(period.end)}</div>
        </article>
      `;
    })
    .join("");
};

const renderSummaryCards = (report) => {
  document.querySelector("#summary-grid").innerHTML = Object.entries(report.summary.metrics)
    .map(([metric, snapshot]) => `
      <article class="summary-card">
        <p class="metric-label">${escapeHtml(METRIC_LABELS[metric])}</p>
        <div class="metric-value">${escapeHtml(formatMetric(metric, snapshot.current))}</div>
        <div class="metric-deltas">
          <div class="delta-row">
            <span>比較対象</span>
            <strong>${escapeHtml(formatMetric(metric, snapshot.previous))}</strong>
          </div>
          <div class="delta-row ${deltaClass(snapshot.change)}">
            <span>${escapeHtml(localizeComparisonLabel(report.comparisonWindow, report.comparisonLabel))}</span>
            <strong>${escapeHtml(formatPercent(snapshot.change))}</strong>
          </div>
        </div>
      </article>
    `)
    .join("");
};

const renderAnomalies = (report) => {
  document.querySelector("#anomaly-grid").innerHTML = report.anomalyCards
    .map((card) => `
      <article class="anomaly-card ${escapeHtml(card.state)}">
        <p class="metric-label">${escapeHtml(METRIC_LABELS[card.metric])}</p>
        <strong>${escapeHtml(formatPercent(card.change))}</strong>
        <span class="table-label">現在 ${escapeHtml(formatMetric(card.metric, card.current))}</span>
        <span class="table-label">比較対象 ${escapeHtml(formatMetric(card.metric, card.previous))}</span>
      </article>
    `)
    .join("");
};

const renderDimensionTabs = (report) => {
  if (!state.activeDimension) {
    state.activeDimension = report.dimensionInsights[0]?.key ?? null;
  }

  document.querySelector("#dimension-tabs").innerHTML = report.dimensionInsights
    .map((dimension) => `
      <button
        type="button"
        class="tab-button ${dimension.key === state.activeDimension ? "is-active" : ""}"
        data-dimension="${escapeHtml(dimension.key)}"
      >
        ${escapeHtml(localizeDimensionLabel(dimension.key, dimension.label))}
      </button>
    `)
    .join("");
};

const renderDimensionPanel = (report) => {
  const dimension =
    report.dimensionInsights.find((entry) => entry.key === state.activeDimension) ??
    report.dimensionInsights[0];

  if (!dimension) {
    document.querySelector("#dimension-content").innerHTML = '<div class="empty">ディメンションデータがありません。</div>';
    return;
  }

  const featured = dimension.primarySegment;
  const segmentCards = dimension.topSegments
    .map((segment) => `
      <article class="mini-card">
        <p class="eyebrow">${escapeHtml(segment.label)}</p>
        <h3 class="${deltaClass(segment.metrics.sessions.change)}">${escapeHtml(formatPercent(segment.metrics.sessions.change))}</h3>
        <div class="shift-row">
          <div class="table-label">減少セッション</div>
          <strong>${escapeHtml(formatNumber(segment.sessionLoss))}</strong>
        </div>
        <div class="shift-row">
          <div class="table-label">コンバージョン</div>
          <strong class="${deltaClass(segment.metrics.conversions.change)}">${escapeHtml(formatPercent(segment.metrics.conversions.change))}</strong>
        </div>
      </article>
    `)
    .join("");

  document.querySelector("#dimension-content").innerHTML = `
    <div class="dimension-summary">
      <article class="featured-shift">
        <p class="eyebrow">主なセグメント</p>
        <h3>${escapeHtml(featured.label)}</h3>
        <div class="featured-metric ${deltaClass(featured.metrics.sessions.change)}">${escapeHtml(formatPercent(featured.metrics.sessions.change))}</div>
        <div class="detail-grid">
          <div class="detail-item">
            <p class="table-label">セッション</p>
            <strong>${escapeHtml(formatMetric("sessions", featured.metrics.sessions.current))}</strong>
          </div>
          <div class="detail-item">
            <p class="table-label">減少セッション</p>
            <strong>${escapeHtml(formatNumber(featured.sessionLoss))}</strong>
          </div>
          <div class="detail-item">
            <p class="table-label">ユーザー</p>
            <strong>${escapeHtml(formatPercent(featured.metrics.users.change))}</strong>
          </div>
          <div class="detail-item">
            <p class="table-label">コンバージョン</p>
            <strong>${escapeHtml(formatPercent(featured.metrics.conversions.change))}</strong>
          </div>
        </div>
      </article>
      <div class="dimension-list">
        ${segmentCards}
      </div>
    </div>
  `;
};

const renderPriority = (report) => {
  const priorityClass = report.priority.toLowerCase();

  document.querySelector("#priority-panel").innerHTML = `
    <p class="panel-kicker">優先度</p>
    <h2>重要度</h2>
    <p class="priority-pill ${escapeHtml(priorityClass)}">${escapeHtml(localizePriority(report.priority))}</p>
    <p class="hero-text">
      しきい値を超えた指標: ${escapeHtml(report.summary.triggeredMetrics.map((metric) => METRIC_LABELS[metric]).join("、") || "なし")}。
      現在の比較軸における運用上の重要度をここで確認できます。
    </p>
  `;
};

const renderRunHistory = () => {
  const target = document.querySelector("#run-history");

  if (state.runHistory.status === "loading") {
    target.innerHTML = '<div class="empty">最新 run を読み込み中...</div>';
    return;
  }

  if (state.runHistory.status !== "ready" || !state.runHistory.viewModel) {
    target.innerHTML = `
      <div class="empty">
        run index が見つかりません: <code>${escapeHtml(RUN_INDEX_PATH)}</code>
      </div>
    `;
    return;
  }

  const { viewModel } = state.runHistory;
  const sources = [...new Set(viewModel.jobs.map((job) => job.request?.source ?? "unknown"))];
  const primarySource = sources.length === 1 ? sources[0] : "mixed";
  const summaryLinks = [
    { label: "最新インデックス", url: viewModel.latestIndexUrl },
    { label: "バッチマニフェスト", url: viewModel.batchManifestUrl },
    state.liveAnalysis.status === "ready"
      ? { label: "live 分析", url: LIVE_ANALYSIS_SUMMARY_PATH }
      : null,
  ].filter(Boolean).filter((item) => item.url);

  target.innerHTML = `
    <div class="run-summary-grid">
      <article class="run-summary-card">
        <p class="eyebrow">データソース</p>
        <div class="run-summary-value">
          <span class="source-pill ${escapeHtml(primarySource)}">${escapeHtml(localizeSourceLabel(primarySource))}</span>
        </div>
      </article>
      <article class="run-summary-card">
        <p class="eyebrow">バッチ</p>
        <div class="run-summary-value">${escapeHtml(viewModel.batchId)}</div>
      </article>
      <article class="run-summary-card">
        <p class="eyebrow">生成時刻</p>
        <div class="run-summary-value">${escapeHtml(formatDateTime(viewModel.generatedAt))}</div>
      </article>
      <article class="run-summary-card">
        <p class="eyebrow">優先度</p>
        <div class="run-summary-value">
          <span class="priority-pill ${escapeHtml(viewModel.priority.toLowerCase())}">${escapeHtml(localizePriority(viewModel.priority))}</span>
        </div>
      </article>
      <article class="run-summary-card">
        <p class="eyebrow">ジョブ数</p>
        <div class="run-summary-value">${escapeHtml(String(viewModel.jobs.length))}</div>
      </article>
    </div>
    <div class="artifact-links">
      ${summaryLinks
        .map(
          (item) => `
            <a class="artifact-link" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">
              ${escapeHtml(item.label)}
            </a>
          `
        )
        .join("")}
    </div>
    <div class="run-job-list">
      ${viewModel.jobs
        .map((job) => {
          const request = job.request;
          const artifacts = [
            { label: ARTIFACT_LABELS.manifest, url: job.manifestUrl },
            ...job.files.map((file) => ({
              label: ARTIFACT_LABELS[file.format] ?? humanizeKey(file.format),
              url: file.url
            }))
          ].filter((item) => item.url);

          return `
            <article class="run-job-card">
              <div class="run-job-top">
                <div>
                  <p class="eyebrow">${escapeHtml(JOB_KIND_LABELS[job.kind] ?? humanizeKey(job.kind))}</p>
                  <h3>${escapeHtml(job.jobId)}</h3>
                </div>
                <div class="run-pill-stack">
                  <span class="source-pill ${escapeHtml(request?.source ?? "unknown")}">${escapeHtml(localizeSourceLabel(request?.source ?? "unknown"))}</span>
                  <span class="priority-pill ${escapeHtml(job.priority.toLowerCase())}">${escapeHtml(localizePriority(job.priority))}</span>
                </div>
              </div>
              <div class="run-meta-list">
                <div class="run-meta-item">
                  <span class="table-label">データソース</span>
                  <strong>${escapeHtml(localizeSourceLabel(request?.source ?? "unknown"))}</strong>
                </div>
                <div class="run-meta-item">
                  <span class="table-label">比較軸</span>
                  <strong>${escapeHtml(request?.comparisonWindow ? localizeComparisonLabel(request.comparisonWindow) : "取得不可")}</strong>
                </div>
                <div class="run-meta-item">
                  <span class="table-label">期間</span>
                  <strong>${escapeHtml(request ? `${request.startDate} 〜 ${request.endDate}` : "取得不可")}</strong>
                </div>
                <div class="run-meta-item">
                  <span class="table-label">指標</span>
                  <strong>${escapeHtml(Array.isArray(request?.metrics) ? request.metrics.map((metric) => METRIC_LABELS[metric] ?? metric).join("、") : "取得不可")}</strong>
                </div>
              </div>
              <div class="artifact-links">
                ${artifacts
                  .map(
                    (item) => `
                      <a class="artifact-link" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">
                        ${escapeHtml(item.label)}
                      </a>
                    `
                  )
                  .join("")}
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
};

const renderHypotheses = (report) => {
  document.querySelector("#hypotheses-list").innerHTML = report.hypotheses
    .map((hypothesis) => `
      <article class="hypothesis-card">
        <div class="hypothesis-top">
          <div>
            <p class="eyebrow">${escapeHtml(localizePriority(hypothesis.priority))} 優先度</p>
            <h3>${escapeHtml(translateStaticText(hypothesis.title))}</h3>
          </div>
          <span class="priority-pill ${escapeHtml(hypothesis.priority.toLowerCase())}">${escapeHtml(localizePriority(hypothesis.priority))}</span>
        </div>
        <p>${escapeHtml(translateStaticText(hypothesis.detail))}</p>
        <ul class="evidence-list">
          ${hypothesis.evidence
            .map(
              (item) => `
                <li>
                  <strong>${escapeHtml(translateStaticText(item.dimension))}</strong>
                  <span>${escapeHtml(item.segment)}</span>
                  <span class="${deltaClass(item.sessionsChange)}">${escapeHtml(formatPercent(item.sessionsChange))}</span>
                </li>
              `
            )
            .join("")}
        </ul>
      </article>
    `)
    .join("");
};

const renderNextChecks = (report) => {
  document.querySelector("#next-checks").innerHTML = report.nextChecks
    .map((check, index) => `
      <li class="check-card">
        <span class="check-index">${escapeHtml(String(index + 1))}</span>
        <span>${escapeHtml(translateNextCheck(check))}</span>
      </li>
    `)
    .join("");
};

const renderTable = (report) => {
  document.querySelector("#dropped-url-rows").innerHTML = report.topDroppedUrls
    .map((url) => `
      <tr class="priority-row ${escapeHtml(url.priority.toLowerCase())}">
        <td class="url-cell">
          <div class="url-headline">
            <strong>${escapeHtml(url.pagePath)}</strong>
            <span class="priority-pill ${escapeHtml(url.priority.toLowerCase())}">${escapeHtml(localizePriority(url.priority))}</span>
          </div>
          <div class="driver-chip-row">
            ${url.drivers
              .map((driver) => `<span class="driver-chip">${escapeHtml(translateDriver(driver))}</span>`)
              .join("")}
          </div>
        </td>
        <td>${escapeHtml(translateStaticText(url.articleGroup))}</td>
        <td>${escapeHtml(url.directory)}</td>
        <td class="${deltaClass(url.sessions.change)}">${escapeHtml(formatPercent(url.sessions.change))}</td>
        <td class="${deltaClass(url.users.change)}">${escapeHtml(formatPercent(url.users.change))}</td>
        <td class="${deltaClass(url.conversions.change)}">${escapeHtml(formatPercent(url.conversions.change))}</td>
        <td class="${deltaClass(url.cvr.change)}">${escapeHtml(formatPercent(url.cvr.change))}</td>
        <td><span class="priority-pill ${escapeHtml(url.priority.toLowerCase())}">${escapeHtml(localizePriority(url.priority))}</span></td>
      </tr>
    `)
    .join("");
};

const render = (appState) => {
  renderHero(appState);
  renderSourceControls(appState);
  renderComparisonControls(appState);
  renderSummaryCards(appState.report);
  renderAnomalies(appState.report);
  renderRunHistory();
  renderDimensionTabs(appState.report);
  renderDimensionPanel(appState.report);
  renderPriority(appState.report);
  renderHypotheses(appState.report);
  renderNextChecks(appState.report);
  renderTable(appState.report);
};

const fetchJson = async (url) => {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch {
    return null;
  }
};

const loadRunHistory = async () => {
  state.runHistory = {
    status: "loading",
    viewModel: null
  };
  renderRunHistory();

  const latestIndex = await fetchJson(RUN_INDEX_PATH);
  if (!latestIndex) {
    state.runHistory = {
      status: "empty",
      viewModel: null
    };
    renderRunHistory();
    return;
  }

  const batchManifestPath = toPublicArtifactPath(latestIndex.batchManifestPath);
  const batchManifest = batchManifestPath ? await fetchJson(batchManifestPath) : null;

  state.runHistory = {
    status: "ready",
    viewModel: buildRunHistoryViewModel(latestIndex, batchManifest)
  };
  renderRunHistory();
};

const loadState = () => {
  const appState = getActiveAppState();

  if (!appState.report.dimensionInsights.some((dimension) => dimension.key === state.activeDimension)) {
    state.activeDimension = appState.report.dimensionInsights[0]?.key ?? null;
  }

  render(appState);
  setActiveNavLink();
};

const loadLiveAnalysis = async () => {
  state.liveAnalysis = {
    status: "loading",
    reports: {},
  };

  const entries = await Promise.all(
    Object.entries(LIVE_ANALYSIS_REPORT_PATHS).map(async ([window, url]) => [window, await fetchJson(url)]),
  );

  const reports = Object.fromEntries(entries.filter(([, report]) => report));
  state.liveAnalysis = {
    status: Object.keys(reports).length > 0 ? "ready" : "empty",
    reports,
  };

  if (state.liveAnalysis.status === "ready") {
    state.dataMode = "live";
  }

  loadState();
};

document.addEventListener("click", (event) => {
  const navLink = event.target.closest("[data-nav-link]");
  if (navLink) {
    setActiveNavLink(navLink.getAttribute("href"));
    return;
  }

  const sourceButton = event.target.closest("[data-source-mode]");
  if (sourceButton) {
    state.dataMode = sourceButton.dataset.sourceMode;
    loadState();
    return;
  }

  const comparisonButton = event.target.closest("[data-comparison]");
  if (comparisonButton) {
    if (comparisonButton.hasAttribute("disabled")) {
      return;
    }
    state.comparisonWindow = comparisonButton.dataset.comparison;
    loadState();
    return;
  }

  const dimensionButton = event.target.closest("[data-dimension]");
  if (dimensionButton) {
    state.activeDimension = dimensionButton.dataset.dimension;
    loadState();
  }
});

window.addEventListener("hashchange", () => {
  setActiveNavLink();
});

loadState();
void loadLiveAnalysis();
void loadRunHistory();
