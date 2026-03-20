const STORAGE_KEY = "businessSalesDashboardDataV8";
const PRESENTATION_MODE_KEY = "dashboardPresentationModeV1";
const DASHBOARD_VIEW_STATE_KEY = "dashboardViewStateV4";
const backend = window.DashboardBackend;
const dataStorage = backend?.storage;
const insightsEngine = window.DashboardInsightsEngine;
const DASHBOARD_PAGE = document.body?.dataset?.dashboardPage || "dashboard";
const IS_INSIGHTS_PAGE = DASHBOARD_PAGE === "insights";
const HAS_DASHBOARD_INSIGHTS_MODAL = Boolean(document.getElementById("dashboardInsightsModal"));
const ALL_YEARS = "All";
const SUPPORTED_YEARS = backend?.SUPPORTED_YEARS || ["2023", "2024", "2025"];
const DEFAULT_DASHBOARD_YEAR = backend?.DEFAULT_YEAR || SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1] || "2025";
const DASHBOARD_CHANNELS = backend?.SALES_CHANNEL_VALUES || ["Physical Store", "Online Store"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CHART_GROUP_DEFAULTS = {
  "Sales Performance": "monthlyRevenueTrendChart",
  "Customer Insights": "paymentRevenueBars",
  "Product Performance": "topProductsRevenueBars"
};
const SUBJECT_KEY_TO_LABEL = {
  monthlyRevenueTrendChart: "Monthly Revenue Trend",
  branchPerformancePie: "Branch Performance",
  salesByDayChart: "Sales by Day",
  paymentRevenueBars: "Payment Methods",
  customerTypeDiscountBars: "Customer Type Discounts",
  salesChannelBars: "Sales Channel Mix",
  topProductsRevenueBars: "Top Selling Products",
  statusTransactionsBars: "Order Status",
  revenueByCategoryBars: "Revenue by Category"
};
const SUBJECT_LABEL_TO_KEY = Object.fromEntries(
  Object.entries(SUBJECT_KEY_TO_LABEL).map(([key, value]) => [value, key])
);
const CITY_COLORS = ["#e59f96", "#d1a000", "#9fb8ae", "#d9988d", "#bfb2a8", "#9f4f48", "#d9b6ae"];
const BRANCH_COLOR_MAP = {
  "Bacolor (Main)": "#e59f96",
  Angeles: "#d1a000",
  Lubao: "#9fb8ae",
  "San Fernando": "#d9988d",
  Guagua: "#bfb2a8"
};
const INSIGHT_COLORS = ["#e59f96", "#d1a000", "#9fb8ae", "#d9988d", "#bfb2a8", "#9f4f48"];
const REVENUE_CATEGORY_BAR_GRADIENTS = [
  ["#a11d5b", "#c02b6c"],
  ["#a11d5b", "#c02b6c"],
  ["#a11d5b", "#c02b6c"],
  ["#a11d5b", "#c02b6c"],
  ["#a11d5b", "#c02b6c"],
  ["#a11d5b", "#c02b6c"]
];
const REVENUE_CATEGORY_BAR_OUTER_GRADIENTS = [
  ["#c84b80", "#d96593"],
  ["#c84b80", "#d96593"],
  ["#c84b80", "#d96593"],
  ["#c84b80", "#d96593"],
  ["#c84b80", "#d96593"],
  ["#c84b80", "#d96593"]
];
const CHART_COLORS = {
  bar: "#e59f96",
  barAlt: "#d9988d",
  line: "#9f4f48",
  point: "#d1a000",
  grid: "#cbbeb6",
  axis: "#8a7d76",
  text: "#433934",
  textMuted: "#564c47",
  empty: "#6a605b",
  surface: "#f8edeb"
};

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

const zoomState = {
  activeSource: null
};
let cachedTransactions = [];
let dataSourceStatus = {
  type: "seed",
  label: "Seed Data",
  detail: "Using bundled seed data."
};

function isSupportedDashboardTransaction(tx) {
  const year = backend?.getTransactionYear ? backend.getTransactionYear(tx) : String(tx?.date || "").slice(0, 4);
  return SUPPORTED_YEARS.includes(String(year || ""));
}

function sanitizeTransactions(rows) {
  return (Array.isArray(rows) ? rows : []).map(normalizeTransaction).filter((tx) => isSupportedDashboardTransaction(tx));
}

function normalizeTransaction(tx) {
  const normalized = {
    date: backend.normalizeTextValue(tx.date),
    transactionId: backend.normalizeTextValue(tx.transactionId),
    product: backend.normalizeTextValue(tx.product),
    category: backend.normalizeTextValue(tx.category),
    quantity: Number(tx.quantity) || 0,
    unitPrice: Number(tx.unitPrice) || 0,
    unitCost: Number(tx.unitCost) || 0,
    discountRate: Number(tx.discountRate) || 0,
    discountAmount: Number(tx.discountAmount) || 0,
    salesRevenue: Number(tx.salesRevenue) || 0,
    grossProfit: Number(tx.grossProfit) || 0,
    branch: backend.normalizeBranch(tx.branch),
    customerType: backend.normalizeCustomerType(tx.customerType),
    salesChannel: backend.normalizeSalesChannel(tx.salesChannel),
    paymentMethod: backend.normalizePaymentMethod(tx.paymentMethod),
    status: backend.normalizeStatus(tx.status)
  };
  return {
    ...normalized,
    ...backend.calculateTransactionTotals(normalized)
  };
}

function getSeedData() {
  if (
    typeof DEFAULT_DASHBOARD_DATA === "object" &&
    DEFAULT_DASHBOARD_DATA &&
    Array.isArray(DEFAULT_DASHBOARD_DATA.transactions)
  ) {
    return sanitizeTransactions(DEFAULT_DASHBOARD_DATA.transactions);
  }
  return [];
}

cachedTransactions = getSeedData();

function setDataSourceStatus(type, label, detail) {
  dataSourceStatus = {
    type: type || "seed",
    label: label || "Seed Data",
    detail: detail || ""
  };
}

function renderDataSourceStatus() {
  const heroWrap = document.querySelector(".hero-title-wrap");
  if (!heroWrap) return;

  let badge = document.getElementById("dashboardDataSourceStatus");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "dashboardDataSourceStatus";
    heroWrap.appendChild(badge);
  }

  badge.className = `storage-status-note is-${dataSourceStatus.type || "seed"}`;
  badge.innerHTML = `<strong>Data Source</strong><span>${escapeHtml(dataSourceStatus.label || "Seed Data")}</span><span>${escapeHtml(
    dataSourceStatus.detail || ""
  )}</span>`;
}

function readLegacyStoredDataset() {
  const raw = readStorage(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.transactions) ? parsed : null;
  } catch {
    return null;
  }
}

async function hydrateTransactions() {
  const seedTransactions = getSeedData();
  cachedTransactions = seedTransactions;
  setDataSourceStatus("seed", "Seed Data", "Using bundled seed data.");

  let source = null;
  try {
    source = (await dataStorage?.loadDataset?.(STORAGE_KEY)) || null;
  } catch {
    source = null;
  }

  const legacyData = readLegacyStoredDataset();
  if (!source && legacyData) {
    source = legacyData;
    setDataSourceStatus("local", "Legacy Browser Data", "Loaded from older browser storage.");
    try {
      await dataStorage?.saveDataset?.(STORAGE_KEY, legacyData);
      localStorage.removeItem(STORAGE_KEY);
      setDataSourceStatus("indexeddb", "IndexedDB", "Migrated saved browser data.");
    } catch {
      // Keep legacy localStorage data in place if migration fails.
    }
  }

  if (source && Array.isArray(source.transactions)) {
    const sanitized = sanitizeTransactions(source.transactions);
    if (sanitized.length) {
      cachedTransactions = sanitized;
      if (dataSourceStatus.type === "seed") {
        setDataSourceStatus("indexeddb", "IndexedDB", "Loaded persisted dashboard data.");
      }
    }
  }

  return cachedTransactions;
}

function getTransactions() {
  return cachedTransactions.length ? cachedTransactions : getSeedData();
}

function getDefaultDashboardState() {
  return {
    year: DEFAULT_DASHBOARD_YEAR,
    month: "All",
    city: "All",
    channel: "All",
    dashboardChartGroup: "Sales Performance",
    insightsChart: CHART_GROUP_DEFAULTS["Sales Performance"],
    dateStart: "",
    dateEnd: ""
  };
}

function loadDashboardState() {
  const defaults = getDefaultDashboardState();
  try {
    const raw = readStorage(DASHBOARD_VIEW_STATE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const transactions = getTransactions();
    return insightsEngine?.normalizeState
      ? insightsEngine.normalizeState({ ...defaults, ...(parsed || {}) }, transactions)
      : { ...defaults, ...(parsed || {}) };
  } catch {
    return defaults;
  }
}

const state = loadDashboardState();

function saveDashboardState() {
  writeStorage(DASHBOARD_VIEW_STATE_KEY, JSON.stringify(state));
}

function parseDate(tx) {
  const d = new Date(tx.date);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function formatCompactCurrency(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    notation: "compact",
    maximumFractionDigits: 1
  }).format(Number(value) || 0);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatProductDisplayLabel(label) {
  return String(label || "")
    .replace(/\s*\(/g, " (")
    .replace(/\)\s*/g, ") ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function toTailwindArbitraryValue(value) {
  return String(value || "").replace(/\s+/g, "_");
}

function toTailwindWidthClass(width) {
  const safeWidth = Math.max(0, Math.min(100, Number(width) || 0));
  return `w-[${safeWidth.toFixed(2).replace(/\.?0+$/, "")}%]`;
}

function toTailwindHeightClass(height) {
  return `h-[${Math.max(0, Math.round(Number(height) || 0))}px]`;
}

function toTailwindBackgroundClass(background) {
  return `bg-[${toTailwindArbitraryValue(background)}]`;
}

function getActiveChartGroup() {
  return state.dashboardChartGroup || "Sales Performance";
}

function getActiveInsightsSubjectKey() {
  return state.insightsChart || CHART_GROUP_DEFAULTS[getActiveChartGroup()] || "monthlyRevenueTrendChart";
}

function getActiveChartLabel() {
  return getActiveChartGroup();
}

function getCurrentDateScopeInfo() {
  const info = insightsEngine?.getDateScopeInfo ? insightsEngine.getDateScopeInfo(state) : null;
  return info || { label: state.year === ALL_YEARS ? "All Years" : `Full Year ${state.year || DEFAULT_DASHBOARD_YEAR}`, type: "year" };
}

function setInsightsChartFromGroup(groupName) {
  state.insightsChart = CHART_GROUP_DEFAULTS[groupName] || state.insightsChart || "monthlyRevenueTrendChart";
}

function initSidebar() {
  const toggle = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("sidebar");
  const syncUi = () => window.DashboardUI?.apply?.(document);
  if (!toggle || !sidebar) return;

  toggle.addEventListener("click", () => {
    if (window.innerWidth <= 980) {
      document.body.classList.toggle("sidebar-open");
      syncUi();
      return;
    }
    document.body.classList.remove("sidebar-open");
    document.body.classList.toggle("sidebar-collapsed");
    syncUi();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) {
      document.body.classList.remove("sidebar-open");
      syncUi();
    }
  });

  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 980) {
        document.body.classList.remove("sidebar-open");
        syncUi();
      }
    });
  });
}

function initRefreshButton() {
  const refreshBtn = document.getElementById("refreshDashboardButton");
  if (!refreshBtn) return;

  refreshBtn.addEventListener("click", () => {
    window.location.reload();
  });
}

function initFullscreenButton() {
  const fullscreenBtn = document.getElementById("toggleFullscreenButton");
  if (!fullscreenBtn) return;

  const updateButtonState = () => {
    const isFullscreen = Boolean(document.fullscreenElement);
    fullscreenBtn.innerHTML = isFullscreen
      ? '<i class="bi bi-fullscreen-exit" aria-hidden="true"></i>'
      : '<i class="bi bi-arrows-fullscreen" aria-hidden="true"></i>';
    fullscreenBtn.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
    fullscreenBtn.title = isFullscreen ? "Exit fullscreen" : "Enter fullscreen";
  };

  fullscreenBtn.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser fullscreen rejections and leave current state as-is.
    }
  });

  document.addEventListener("fullscreenchange", updateButtonState);
  updateButtonState();
}

function initLoadingState() {
  window.requestAnimationFrame(() => {
    document.body.classList.remove("is-loading");
  });
}

function applyPresentationMode(enabled) {
  document.body.classList.toggle("presentation-mode", Boolean(enabled));
}

function initPresentationMode() {
  const btn = document.getElementById("togglePresentationButton");
  const saved = readStorage(PRESENTATION_MODE_KEY) === "1";
  applyPresentationMode(saved);

  if (!btn) return;
  btn.addEventListener("click", () => {
    const next = !document.body.classList.contains("presentation-mode");
    applyPresentationMode(next);
    writeStorage(PRESENTATION_MODE_KEY, next ? "1" : "0");
  });
}

function uniqueYears(transactions) {
  const years = new Set();
  for (const tx of transactions) {
    const d = parseDate(tx);
    if (d) years.add(String(d.getFullYear()));
  }
  return [...years].sort();
}

function uniqueCities(transactions) {
  const cities = new Set(transactions.map((tx) => tx.branch || "Unknown"));
  return [...cities].sort();
}

function uniqueChannels(transactions) {
  const channels = new Set(transactions.map((tx) => tx.salesChannel || "Unknown"));
  return [...channels].sort();
}

function getDateBounds(transactions) {
  const dates = (transactions || []).map((tx) => tx.date).filter(Boolean).sort();
  return {
    min: dates[0] || "",
    max: dates[dates.length - 1] || ""
  };
}

function normalizeDashboardState(allTransactions = getTransactions()) {
  if (!insightsEngine?.normalizeState) return;
  Object.assign(state, insightsEngine.normalizeState(state, allTransactions));
}

function sanitizeInsightKey(value) {
  return String(value || "All").replaceAll(/[^a-zA-Z0-9]+/g, "");
}

function getFilterInsightKey(containerId, value) {
  const suffix = sanitizeInsightKey(value);
  const map = {
    insightChartFilter: `filterInsightChart${suffix}`,
    yearFilter: `filterYear${suffix}`,
    monthFilter: `filterMonth${suffix}`,
    cityFilter: `filterCity${suffix}`,
    channelFilter: `filterChannel${suffix}`
  };
  return map[containerId] || "";
}

function openDashboardFilterInsightsModal(insightKey, label = "Dashboard Filter") {
  if (!HAS_DASHBOARD_INSIGHTS_MODAL || typeof window.openDashboardInsightsModal !== "function" || !insightKey) return;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.dataset.insightKey = insightKey;
  trigger.dataset.modalScope = "filter";
  trigger.dataset.modalLabel = label;
  trigger.setAttribute("aria-label", `Open insights for ${label}`);
  window.openDashboardInsightsModal(trigger);
}

function renderFilterButtons(containerId, items, selected, onPick, className = "chip-btn") {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;

  wrap.innerHTML = items
    .map(
      (item) =>
        `<button type="button" class="${className} ${selected === item ? "active" : ""}" data-value="${escapeHtml(
          item
        )}">${escapeHtml(item)}</button>`
    )
    .join("");

  wrap.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const picked = btn.dataset.value || "All";
      onPick(picked);
    });
  });
}

function getScopedTransactions(allTransactions = getTransactions()) {
  return filterTransactions(allTransactions, { includeTimeframe: false });
}

function getDateRangeFilterLabel() {
  if (!state.dateStart && !state.dateEnd) return "Date Range: All Dates";
  return `Date Range: ${state.dateStart || "Start"} to ${state.dateEnd || "End"}`;
}

function getDashboardInsightsFilterContext() {
  const dateScope = getCurrentDateScopeInfo();
  return [
    {
      key: getFilterInsightKey("insightChartFilter", getActiveChartLabel()),
      label: `Sales Charts: ${getActiveChartLabel()}`
    },
    {
      key: getFilterInsightKey("yearFilter", state.year),
      label: `Year: ${state.year}`
    },
    {
      key: `filterDateScope${sanitizeInsightKey(dateScope.type)}`,
      label: `Date Scope: ${dateScope.label}`
    },
    {
      key: getFilterInsightKey("monthFilter", state.month),
      label: `Month: ${state.month}`
    },
    {
      key: getFilterInsightKey("cityFilter", state.city),
      label: `Branch/Location: ${state.city}`
    },
    {
      key: getFilterInsightKey("channelFilter", state.channel),
      label: `Sales Channel: ${state.channel}`
    },
    {
      key: state.dateStart || state.dateEnd ? "filterDateRangeCustom" : "filterDateRangeAll",
      label: getDateRangeFilterLabel()
    }
  ].filter((entry) => entry.key);
}

window.getDashboardInsightsFilterContext = getDashboardInsightsFilterContext;

function updateDashboardSections() {
  const dashboardChartsArea = document.getElementById("dashboardChartsArea");
  const allChartsView = document.getElementById("allChartsView");
  const singleChartDetail = document.getElementById("singleChartDetail");
  const salesPerformanceSection = document.getElementById("salesPerformanceSection");
  const customerInsightsSection = document.getElementById("customerInsightsSection");
  const productPerformanceSection = document.getElementById("productPerformanceSection");
  const salesPerformanceDetail = document.getElementById("salesPerformanceDetail");
  const customerInsightsDetail = document.getElementById("customerInsightsDetail");
  const productPerformanceDetail = document.getElementById("productPerformanceDetail");
  const activeGroup = getActiveChartGroup();
  const showSalesPerformance = activeGroup === "Sales Performance";
  const showCustomerInsights = activeGroup === "Customer Insights";
  const showProductPerformance = activeGroup === "Product Performance";

  if (dashboardChartsArea) {
    dashboardChartsArea.classList.add("category-view-active");
    dashboardChartsArea.classList.remove("all-overview-mode", "single-chart-mode");
    dashboardChartsArea.classList.toggle("sales-performance-focus", showSalesPerformance);
  }
  if (allChartsView) {
    allChartsView.classList.add("is-hidden-section");
  }
  if (salesPerformanceSection) {
    salesPerformanceSection.classList.add("is-hidden-section");
  }
  if (customerInsightsSection) {
    customerInsightsSection.classList.add("is-hidden-section");
  }
  if (productPerformanceSection) {
    productPerformanceSection.classList.add("is-hidden-section");
  }
  if (salesPerformanceDetail) {
    salesPerformanceDetail.classList.toggle("is-hidden-section", !showSalesPerformance);
  }
  if (customerInsightsDetail) {
    customerInsightsDetail.classList.toggle("is-hidden-section", !showCustomerInsights);
  }
  if (productPerformanceDetail) {
    productPerformanceDetail.classList.toggle("is-hidden-section", !showProductPerformance);
  }
  if (singleChartDetail) {
    singleChartDetail.classList.add("is-hidden-section");
  }
}

function stripIdsFromClone(node) {
  if (!(node instanceof HTMLElement)) return;
  node.removeAttribute("id");
  node.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
}

function cloneWithoutIds(node) {
  if (!(node instanceof HTMLElement)) return null;
  const clone = node.cloneNode(true);
  stripIdsFromClone(clone);
  return clone;
}

function syncCategoryView(targetId, sourceId) {
  const target = document.getElementById(targetId);
  const source = document.getElementById(sourceId);
  if (!target || !source) return;

  target.innerHTML = "";
  source.querySelectorAll(".viz-panel").forEach((card, index) => {
    const clone = cloneWithoutIds(card);
    if (!clone) return;
    if (targetId === "salesPerformanceDetail") {
      clone.classList.add("sales-performance-card");
      if (index === 0) clone.classList.add("sales-performance-monthly");
      if (index === 1) clone.classList.add("sales-performance-branch");
      if (index === 2) clone.classList.add("sales-performance-daily");
    }
    if (targetId === "customerInsightsDetail") {
      clone.classList.add("customer-insights-card");
      if (index === 0) clone.classList.add("customer-insights-payment");
      if (index === 1) clone.classList.add("customer-insights-discounts");
      if (index === 2) clone.classList.add("customer-insights-channel");
    }
    if (targetId === "productPerformanceDetail") {
      clone.classList.add("product-performance-card");
      if (index === 0) clone.classList.add("product-performance-top");
      if (index === 1) clone.classList.add("product-performance-status");
      if (index === 2) clone.classList.add("product-performance-category");
    }
    target.appendChild(clone);
  });
}

function syncCategoryViews() {
  syncCategoryView("salesPerformanceDetail", "salesPerformanceSection");
  syncCategoryView("customerInsightsDetail", "customerInsightsSection");
  syncCategoryView("productPerformanceDetail", "productPerformanceSection");
}

function syncSingleChartView() {
  const target = document.getElementById("singleChartDetail");
  if (!target) return;
  target.innerHTML = "";
  target.classList.add("is-hidden-section");
}

function filterTransactions(transactions, options = {}) {
  if (insightsEngine?.filterTransactions) {
    return insightsEngine.filterTransactions(transactions, state, {
      includeTimeframe: options.includeTimeframe !== false
    });
  }

  return transactions;
}

function setKpis(filtered) {
  const transactions = filtered.length;
  const qty = filtered.reduce((sum, tx) => sum + tx.quantity, 0);
  const discounts = filtered.reduce((sum, tx) => sum + (Number(tx.discountAmount) || 0), 0);
  const revenue = filtered.reduce((sum, tx) => sum + tx.salesRevenue, 0);
  const profit = filtered.reduce((sum, tx) => sum + tx.grossProfit, 0);
  const avgOrder = transactions > 0 ? revenue / transactions : 0;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText("kpiTransactions", transactions.toLocaleString("en-US"));
  setText(
    "kpiQuantity",
    qty.toLocaleString("en-US", {
      maximumFractionDigits: 0
    })
  );
  setText("kpiRevenue", formatCurrency(revenue));
  setText("kpiDiscounts", formatCurrency(discounts));
  setText("kpiProfit", formatCurrency(profit));
  setText("kpiAvgOrder", formatCurrency(avgOrder));
  setText("kpiMargin", `${margin.toFixed(1)}%`);
}

function aggregateBy(filtered, key, metric = "count") {
  const map = new Map();
  for (const tx of filtered) {
    const group = tx[key] || "Unknown";
    if (!map.has(group)) map.set(group, 0);
    const add = metric === "count" ? 1 : Number(tx[metric]) || 0;
    map.set(group, map.get(group) + add);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

function renderHorizontalBars(elId, rows, isCurrency = false, limit = Number.POSITIVE_INFINITY) {
  const wrap = document.getElementById(elId);
  if (!wrap) return;
  const top = rows.slice(0, limit);
  if (!top.length) {
    wrap.innerHTML = `<p class="empty-state">No data for selected filters.</p>`;
    return;
  }
  const max = top.length ? top[0][1] : 1;

  wrap.innerHTML = top
    .map(([label, value]) => {
      const width = max > 0 ? (value / max) * 100 : 0;
      return `
        <div class="hbar-row">
          <span class="hbar-label">${escapeHtml(label)}</span>
          <div class="hbar-track"><div class="hbar-fill ${toTailwindWidthClass(width)}"></div></div>
          <span class="hbar-value">${isCurrency ? formatCurrency(value) : Math.round(value)}</span>
        </div>
      `;
    })
    .join("");
}

function buildConicGradient(rows) {
  const total = rows.reduce((sum, [, value]) => sum + value, 0) || 1;
  let start = 0;
  const slices = rows.map(([, value], index) => {
    const percent = (value / total) * 100;
    const end = start + percent;
    const color = INSIGHT_COLORS[index % INSIGHT_COLORS.length];
    const slice = `${color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
    start = end;
    return slice;
  });
  return `conic-gradient(${slices.join(", ")})`;
}

function renderInsightDonut(elId, rows, config = {}) {
  const wrap = document.getElementById(elId);
  if (!wrap) return;

  const top = rows.slice(0, config.limit || 5);
  if (!top.length) {
    wrap.innerHTML = `<p class="empty-state">No data for selected filters.</p>`;
    return;
  }

  const total = top.reduce((sum, [, value]) => sum + value, 0);
  const centerValue = config.centerValue ? config.centerValue(total) : formatCurrency(total);
  const gradient = buildConicGradient(top);

  wrap.className = `viz-bars ${config.className || ""}`.trim();
  wrap.innerHTML = `
    <div class="insight-donut-layout">
      <div class="insight-donut-shell">
        <div class="insight-donut-chart ${toTailwindBackgroundClass(gradient)}">
          <div class="insight-donut-core">
            <span>${escapeHtml(config.centerLabel || "Total")}</span>
            <strong>${escapeHtml(centerValue)}</strong>
          </div>
        </div>
      </div>
      <div class="insight-legend">
        ${top
          .map(([label, value], index) => {
            const pct = total > 0 ? (value / total) * 100 : 0;
            const color = INSIGHT_COLORS[index % INSIGHT_COLORS.length];
            const displayValue = config.valueFormatter ? config.valueFormatter(value) : formatCurrency(value);
            return `
              <div class="insight-legend-row">
                <span class="insight-swatch ${toTailwindBackgroundClass(color)}"></span>
                <div class="insight-legend-copy">
                  <strong>${escapeHtml(label)}</strong>
                  <span>${pct.toFixed(1)}% · ${escapeHtml(displayValue)}</span>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderInsightSideBars(elId, rows, config = {}) {
  const wrap = document.getElementById(elId);
  if (!wrap) return;

  const top = rows.slice(0, config.limit || 5);
  if (!top.length) {
    wrap.innerHTML = `<p class="empty-state">No data for selected filters.</p>`;
    return;
  }

  const max = top[0][1] || 1;
  const total = top.reduce((sum, [, value]) => sum + value, 0) || 1;

  wrap.className = "viz-bars insight-sidebars";
  wrap.innerHTML = top
    .map(([label, value], index) => {
      const width = max > 0 ? (value / max) * 100 : 0;
      const pct = (value / total) * 100;
      const palette = config.colors || INSIGHT_COLORS;
      const color = palette[index % palette.length];
      const fillEndColor = config.fillEndColor || "rgba(255,255,255,0.78)";
      const displayLabel = config.labelFormatter ? config.labelFormatter(label) : label;
      const displayValue = config.valueFormatter ? config.valueFormatter(value) : formatCurrency(value);
      const fillClass = toTailwindBackgroundClass(`linear-gradient(90deg, ${color}, ${fillEndColor})`);
      return `
        <div class="insight-sidebar-row">
          <div class="insight-sidebar-meta">
            <strong>${escapeHtml(displayLabel)}</strong>
            <span>${pct.toFixed(1)}% · ${escapeHtml(displayValue)}</span>
          </div>
          <div class="insight-sidebar-track">
            <div class="insight-sidebar-fill ${toTailwindWidthClass(width)} ${fillClass}"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderRevenueByCategoryChart(rows, config = {}) {
  const wrap = document.getElementById("revenueByCategoryBars");
  if (!wrap) return;

  const top = rows.slice(0, config.limit || 5);
  if (!top.length) {
    wrap.className = "viz-bars";
    wrap.innerHTML = `<p class="empty-state">No data for selected filters.</p>`;
    return;
  }

  const max = Math.max(...top.map(([, value]) => value), 1);
  const total = top.reduce((sum, [, value]) => sum + value, 0) || 1;
  const palette = config.colors || ["#e8a39b", "#e0b100", "#a9beb2", "#d9988d", "#bfb2a8"];

  wrap.className = "viz-bars revenue-category-list";
  wrap.innerHTML = top
    .map(([label, value], index) => {
      const width = max > 0 ? (value / max) * 100 : 0;
      const pct = (value / total) * 100;
      const color = palette[index % palette.length];
      const fillEndColor = config.fillEndColor || "#f7d198";
      const fillClass = toTailwindBackgroundClass(`linear-gradient(90deg, ${color}, ${fillEndColor})`);
      return `
        <article class="revenue-category-card">
          <div class="revenue-category-top">
            <div class="revenue-category-copy">
              <strong>${escapeHtml(label)}</strong>
              <span>${pct.toFixed(1)}% share</span>
            </div>
            <span class="revenue-category-value">${escapeHtml(formatCurrency(value))}</span>
          </div>
          <div class="revenue-category-track">
            <div class="revenue-category-fill ${toTailwindWidthClass(width)} ${fillClass}"></div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderInsightColumns(elId, rows, config = {}) {
  const wrap = document.getElementById(elId);
  if (!wrap) return;

  const top = rows.slice(0, config.limit || 5);
  if (!top.length) {
    wrap.innerHTML = `<p class="empty-state">No data for selected filters.</p>`;
    return;
  }

  const max = top[0][1] || 1;
  wrap.className = "viz-bars insight-columns";
  wrap.innerHTML = top
    .map(([label, value], index) => {
      const height = 44 + Math.round((value / max) * 132);
      const color = INSIGHT_COLORS[index % INSIGHT_COLORS.length];
      const displayValue = config.valueFormatter ? config.valueFormatter(value) : formatCurrency(value);
      const barClass = toTailwindBackgroundClass(`linear-gradient(180deg, ${color}, rgba(255,255,255,0.55))`);
      return `
        <div class="insight-column">
          <span class="insight-column-value">${escapeHtml(displayValue)}</span>
          <div class="insight-column-bar ${toTailwindHeightClass(height)} ${barClass}"></div>
          <strong>${escapeHtml(label)}</strong>
        </div>
      `;
    })
    .join("");
}

function renderTopProductsChart(rows) {
  const wrap = document.getElementById("topProductsRevenueBars");
  if (!wrap) return;

  const maxProducts = 6;
  const top = rows.slice(0, maxProducts);
  if (!top.length) {
    wrap.className = "viz-bars";
    wrap.innerHTML = `<p class="empty-state">No data for selected filters.</p>`;
    return;
  }

  const max = Math.max(...top.map(([, value]) => value), 1);
  const total = top.reduce((sum, [, value]) => sum + value, 0) || 1;

  wrap.className = "viz-bars top-products-list";
  wrap.innerHTML = top
    .map(([label, value], index) => {
      const width = max > 0 ? (value / max) * 100 : 0;
      const share = (value / total) * 100;
      const color = INSIGHT_COLORS[index % INSIGHT_COLORS.length];
      const fillClass = toTailwindBackgroundClass(`linear-gradient(90deg, ${color}, rgba(247,209,152,0.96))`);
      return `
        <article class="top-product-row">
          <div class="top-product-rank">${String(index + 1).padStart(2, "0")}</div>
          <div class="top-product-main">
            <div class="top-product-head">
              <strong class="top-product-name" title="${escapeHtml(formatProductDisplayLabel(label))}">${escapeHtml(
                formatProductDisplayLabel(label)
              )}</strong>
              <span class="top-product-value">${escapeHtml(formatCompactCurrency(value))}</span>
            </div>
            <div class="top-product-track">
              <div class="top-product-fill ${toTailwindWidthClass(width)} ${fillClass}"></div>
            </div>
            <div class="top-product-meta">
              <span>${share.toFixed(1)}% of top product revenue</span>
              <span>${Math.round(width)}% of leader</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderWeekdayLine(filtered) {
  const svg = document.getElementById("salesByDayChart");
  if (!svg) return;
  if (!filtered.length) {
    svg.innerHTML = `<text x="50%" y="50%" text-anchor="middle" fill="${CHART_COLORS.empty}" font-size="14">No data for selected filters.</text>`;
    return;
  }

  const amounts = [0, 0, 0, 0, 0, 0, 0];
  for (const tx of filtered) {
    const d = parseDate(tx);
    if (!d) continue;
    const day = (d.getDay() + 6) % 7;
    amounts[day] += tx.salesRevenue;
  }

  const width = 540;
  const height = 220;
  const leftPad = 58;
  const rightPad = 16;
  const topPad = 30;
  const bottomPad = 42;
  const max = Math.max(...amounts, 1);
  const plotW = width - leftPad - rightPad;
  const plotH = height - topPad - bottomPad;
  const tickCount = 4;

  const gridLines = Array.from({ length: tickCount + 1 }, (_, i) => {
    const val = (max * (tickCount - i)) / tickCount;
    const y = topPad + (i * plotH) / tickCount;
    return `
      <line x1="${leftPad}" y1="${y}" x2="${width - rightPad}" y2="${y}" stroke="${CHART_COLORS.grid}" stroke-width="1" />
      <text x="${leftPad - 8}" y="${y + 4}" text-anchor="end" fill="${CHART_COLORS.empty}" font-size="10">${formatCurrency(
        val
      )}</text>
    `;
  }).join("");

  const pointsData = amounts
    .map((v, i) => {
      const x = leftPad + (i * plotW) / 6;
      const y = topPad + plotH - (v / max) * plotH;
      return { x, y, v };
    });

  const points = pointsData.map((pt) => `${pt.x},${pt.y}`).join(" ");

  const labels = WEEKDAYS.map((day, i) => {
    const x = leftPad + (i * plotW) / 6;
    return `<text x="${x}" y="${height - 14}" text-anchor="middle" fill="${CHART_COLORS.textMuted}" font-size="11">${day}</text>`;
  }).join("");

  const circles = pointsData
    .map(
      (pt) =>
        `<circle cx="${pt.x}" cy="${pt.y}" r="3.7" fill="${CHART_COLORS.surface}" stroke="${CHART_COLORS.point}" stroke-width="2"></circle>`
    )
    .join("");

  const valueLabels = pointsData
    .map((pt, index, arr) => {
      const prev = arr[index - 1];
      const next = arr[index + 1];
      const isCrowdedWithPrev = prev && Math.abs(prev.y - pt.y) < 18;
      const isCrowdedWithNext = next && Math.abs(next.y - pt.y) < 18;
      const labelOffset = isCrowdedWithPrev || isCrowdedWithNext ? 18 : 10;
      const labelY = pt.y - labelOffset;
      const labelText = formatCurrency(pt.v);
      const labelWidth = Math.max(42, labelText.length * 6.2);
      return `
        <rect x="${pt.x - labelWidth / 2}" y="${labelY - 11}" width="${labelWidth}" height="16" rx="7" fill="rgba(248, 237, 235, 0.92)" stroke="rgba(159, 79, 72, 0.18)" stroke-width="0.8"></rect>
        <text x="${pt.x}" y="${labelY}" text-anchor="middle" fill="${CHART_COLORS.text}" font-size="10">${labelText}</text>
      `;
    })
    .join("");

  svg.innerHTML = `
    ${gridLines}
    <line x1="${leftPad}" y1="${topPad + plotH}" x2="${width - rightPad}" y2="${topPad + plotH}" stroke="${CHART_COLORS.axis}" stroke-width="1.2" />
    <polyline points="${points}" fill="none" stroke="${CHART_COLORS.line}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    ${circles}
    ${valueLabels}
    ${labels}
  `;
}

function renderMonthlyTransactions(filtered) {
  const svg = document.getElementById("monthlyRevenueTrendChart");
  if (!svg) return;
  if (!filtered.length) {
    svg.innerHTML = `<text x="50%" y="50%" text-anchor="middle" fill="${CHART_COLORS.empty}" font-size="14">No data for selected filters.</text>`;
    return;
  }

  const values = Array(12).fill(0);
  for (const tx of filtered) {
    const d = parseDate(tx);
    if (!d) continue;
    values[d.getMonth()] += tx.salesRevenue;
  }

  const width = 720;
  const leftPad = 44;
  const rightPad = 18;
  const topPad = 28;
  const bottomPad = 44;
  const height = 202 + bottomPad;
  const max = Math.max(...values, 1);
  const plotWidth = width - leftPad - rightPad;
  const plotHeight = height - topPad - bottomPad;
  const slotWidth = plotWidth / values.length;
  const barW = Math.max(slotWidth - 20, 18);
  const tickCount = 4;

  const gridLines = Array.from({ length: tickCount + 1 }, (_, index) => {
    const value = (max * (tickCount - index)) / tickCount;
    const y = topPad + (plotHeight * index) / tickCount;
    return `
      <line x1="${leftPad}" y1="${y}" x2="${width - rightPad}" y2="${y}" stroke="${CHART_COLORS.grid}" stroke-width="1" stroke-dasharray="2 5"></line>
      <text x="${leftPad - 6}" y="${y + 3}" text-anchor="end" fill="${CHART_COLORS.textMuted}" font-size="8">${formatCurrency(
        value
      )}</text>
    `;
  }).join("");

  const axisLine = `<line x1="${leftPad}" y1="${topPad + plotHeight}" x2="${width - rightPad}" y2="${topPad + plotHeight}" stroke="${CHART_COLORS.axis}" stroke-width="1.2"></line>`;

  const bars = values
    .map((v, i) => {
      const h = (v / max) * plotHeight;
      const x = leftPad + i * slotWidth + (slotWidth - barW) / 2;
      const y = topPad + plotHeight - h;
      return `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${CHART_COLORS.barAlt}" stroke="${CHART_COLORS.line}" stroke-width="1"></rect>`;
    })
    .join("");

  const valueLabels = values
    .map((v, i) => {
      if (v <= 0) return "";
      const x = leftPad + i * slotWidth + slotWidth / 2;
      const barHeight = (v / max) * plotHeight;
      const y = topPad + plotHeight - barHeight - 8;
      const labelText = formatCurrency(v);
      const labelWidth = Math.max(42, labelText.length * 6.2);
      return `
        <rect x="${x - labelWidth / 2}" y="${y - 11}" width="${labelWidth}" height="16" rx="7" fill="rgba(248, 237, 235, 0.92)" stroke="rgba(159, 79, 72, 0.18)" stroke-width="0.8"></rect>
        <text x="${x}" y="${y}" text-anchor="middle" fill="${CHART_COLORS.text}" font-size="9">${labelText}</text>
      `;
    })
    .join("");

  const labels = MONTHS.map((m, i) => {
    const x = leftPad + i * slotWidth + slotWidth / 2;
    const y = topPad + plotHeight + 16;
    return `<text x="${x}" y="${y}" text-anchor="middle" fill="${CHART_COLORS.textMuted}" font-size="11">${m}</text>`;
  }).join("");

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = `${gridLines}${axisLine}${bars}${valueLabels}${labels}`;
}

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function piePath(cx, cy, r, start, end) {
  const s = polar(cx, cy, r, end);
  const e = polar(cx, cy, r, start);
  const large = end - start <= 180 ? 0 : 1;
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y} Z`;
}

function getBranchColor(branchName, index = 0) {
  return BRANCH_COLOR_MAP[branchName] || CITY_COLORS[index % CITY_COLORS.length];
}

function renderCityPie(filtered) {
  const svg = document.getElementById("branchPerformancePie");
  const legend = document.getElementById("cityLegend");
  if (!svg || !legend) return;

  const rows = aggregateBy(filtered, "branch", "salesRevenue").slice(0, 5);
  if (!rows.length) {
    svg.innerHTML = `<text x="50%" y="50%" text-anchor="middle" fill="${CHART_COLORS.empty}" font-size="14">No data</text>`;
    legend.innerHTML = "";
    return;
  }
  const total = rows.reduce((s, r) => s + r[1], 0) || 1;

  if (rows.length === 1) {
    const [city, value] = rows[0];
    const color = getBranchColor(city, 0);
    svg.innerHTML = `<circle cx="110" cy="104" r="84" fill="${color}" opacity="0.92"></circle>`;
    legend.innerHTML = `<div><span class="${toTailwindBackgroundClass(color)}"></span>${escapeHtml(city)} 100.0% · ${formatCurrency(
      value
    )}</div>`;
    return;
  }

  let start = 0;
  const slices = rows
    .map(([city, value], i) => {
      const pct = (value / total) * 100;
      const end = start + (value / total) * 360;
      const p = piePath(110, 104, 84, start, end);
      const color = getBranchColor(city, i);
      start = end;
      return `<path d="${p}" fill="${color}" opacity="0.92"></path>`;
    })
    .join("");

  svg.innerHTML = slices;

  legend.innerHTML = rows
    .map(([city, value], i) => {
      const pct = ((value / total) * 100).toFixed(1);
      return `<div><span class="${toTailwindBackgroundClass(getBranchColor(city, i))}"></span>${escapeHtml(city)} ${pct}% · ${formatCurrency(
        value
      )}</div>`;
    })
    .join("");
}

function buildFilterContext() {
  const dateScope = getCurrentDateScopeInfo();
  const parts = [dateScope.label];
  if (dateScope.type === "year" || dateScope.type === "allYears") {
    parts.push("All Months");
  }
  parts.push(state.city === "All" ? "All Branches" : state.city);
  parts.push(state.channel === "All" ? "All Channels" : state.channel);
  return parts.join(" · ");
}

function updateChartSubtitles() {
  const subtitleIds = [
    "subtitlePaymentMethods",
    "subtitleTopProducts",
    "subtitleOrderStatus",
    "subtitleRevenueCategory",
    "subtitleCustomerType",
    "subtitleSalesChannel",
    "subtitleMonthlyTrend",
    "subtitleBranchPerformance",
    "subtitleSalesByDay"
  ];
  const context = buildFilterContext();
  subtitleIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = context;
  });
}

function initDateRangeInputs() {
  const startInput = document.getElementById("dateRangeStart");
  const endInput = document.getElementById("dateRangeEnd");
  const clearButton = document.getElementById("dateRangeClearButton");
  if (!startInput || !endInput) return;

  const all = getTransactions();
  normalizeDashboardState(all);
  const bounds =
    insightsEngine?.getDataBounds && state.year
      ? insightsEngine.getDataBounds(all, state.year)
      : state.year === ALL_YEARS
        ? getDateBounds(all)
        : getDateBounds(all.filter((tx) => String(tx.date || "").startsWith(`${state.year || DEFAULT_DASHBOARD_YEAR}-`)));
  const minDate = bounds.min;
  const maxDate = bounds.max;
  startInput.min = minDate;
  startInput.max = maxDate;
  endInput.min = minDate;
  endInput.max = maxDate;

  startInput.value = state.dateStart;
  endInput.value = state.dateEnd;
  if (clearButton) {
    clearButton.disabled = !state.dateStart && !state.dateEnd;
  }

  if (startInput.dataset.bound !== "true") {
    startInput.dataset.bound = "true";
    startInput.addEventListener("change", () => {
      state.dateStart = startInput.value;
      normalizeDashboardState(all);
      startInput.value = state.dateStart;
      endInput.value = state.dateEnd;
      initFilters();
      renderAll();
    });
  }

  if (endInput.dataset.bound !== "true") {
    endInput.dataset.bound = "true";
    endInput.addEventListener("change", () => {
      state.dateEnd = endInput.value;
      normalizeDashboardState(all);
      startInput.value = state.dateStart;
      endInput.value = state.dateEnd;
      initFilters();
      renderAll();
    });
  }

  if (clearButton && clearButton.dataset.bound !== "true") {
    clearButton.dataset.bound = "true";
    clearButton.addEventListener("click", () => {
      state.dateStart = "";
      state.dateEnd = "";
      startInput.value = "";
      endInput.value = "";
      normalizeDashboardState(all);
      initFilters();
      renderAll();
    });
  }
}

function initResetViewButton() {
  const btn = document.getElementById("resetViewButton");
  if (!btn) return;
  btn.addEventListener("click", () => {
    Object.assign(state, getDefaultDashboardState());
    initFilters();
    initDateRangeInputs();
    renderAll();
  });
}

function initInsightsViewButton() {
  const button = document.getElementById("openInsightsFullscreenButton");
  if (!button || !HAS_DASHBOARD_INSIGHTS_MODAL) return;
  button.setAttribute("type", "button");
}

function decorateDashboardModalTriggers() {
  if (!HAS_DASHBOARD_INSIGHTS_MODAL) return;

  document.querySelectorAll(".stat-card[data-insight-key]").forEach((card) => {
    card.classList.add("dashboard-modal-card-trigger");
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Open insights and recommendations");
    card.dataset.modalVariant = "fullscreen";
  });

  document.querySelectorAll("#dashboardChartsArea .viz-panel[data-insight-key]").forEach((card) => {
    card.classList.add("dashboard-modal-card-trigger");
    card.classList.remove("zoomable-card");
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Open insight and reco for this chart");
    card.dataset.modalVariant = "fullscreen";
  });
}

function getDashboardModalTriggerFromTarget(target) {
  if (!(target instanceof Element) || !HAS_DASHBOARD_INSIGHTS_MODAL) return null;
  return (
    target.closest("#openInsightsFullscreenButton") ||
    target.closest("#dashboardChartsArea .stat-card[data-insight-key]") ||
    target.closest("#dashboardChartsArea .viz-panel[data-insight-key]")
  );
}

function shouldIgnoreDashboardModalTrigger(target, trigger) {
  if (!(target instanceof Element) || !(trigger instanceof Element)) return false;
  const interactiveAncestor = target.closest("button, a, input, select, label, textarea");
  return Boolean(interactiveAncestor && interactiveAncestor !== trigger);
}

function openDashboardModalFromTrigger(trigger) {
  if (!HAS_DASHBOARD_INSIGHTS_MODAL || !(trigger instanceof Element)) return;
  if (typeof window.openDashboardInsightsModal === "function") {
    window.openDashboardInsightsModal(trigger);
  }
}

function initDashboardModalInteractions() {
  if (!HAS_DASHBOARD_INSIGHTS_MODAL) return;
  if (document.body.dataset.dashboardModalInteractionsBound === "true") return;

  document.body.dataset.dashboardModalInteractionsBound = "true";

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const trigger = getDashboardModalTriggerFromTarget(target);
    if (!trigger || shouldIgnoreDashboardModalTrigger(target, trigger)) return;
    openDashboardModalFromTrigger(trigger);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const trigger = getDashboardModalTriggerFromTarget(target);
    if (!trigger || shouldIgnoreDashboardModalTrigger(target, trigger)) return;
    if (target !== trigger) return;
    event.preventDefault();
    openDashboardModalFromTrigger(trigger);
  });
}

function ensureZoomOverlay() {
  let overlay = document.getElementById("cardZoomOverlay");
  if (overlay) return overlay;

  overlay = document.createElement("div");
  overlay.id = "cardZoomOverlay";
  overlay.className = "card-zoom-overlay";
  overlay.innerHTML = `
    <div class="card-zoom-backdrop" data-close-zoom="true"></div>
    <div class="card-zoom-dialog" role="dialog" aria-modal="true" aria-label="Expanded dashboard card">
      <button type="button" class="card-zoom-exit btn btn-outline-secondary" id="cardZoomExitButton">
        <i class="bi bi-x-lg" aria-hidden="true"></i>
        <span>Exit</span>
      </button>
      <div class="card-zoom-content" id="cardZoomContent"></div>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.dataset.closeZoom === "true" || target.closest("#cardZoomExitButton")) {
      closeZoomOverlay();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("is-open")) {
      closeZoomOverlay();
    }
  });

  return overlay;
}

function syncZoomOverlayContent() {
  const overlay = document.getElementById("cardZoomOverlay");
  const content = document.getElementById("cardZoomContent");
  if (!overlay || !content || !zoomState.activeSource) return;

  const clone = zoomState.activeSource.cloneNode(true);
  clone.classList.add("zoom-clone");
  content.innerHTML = "";
  content.appendChild(clone);
}

function openZoomOverlay(source) {
  if (!source) return;
  zoomState.activeSource = source;
  const overlay = ensureZoomOverlay();
  syncZoomOverlayContent();
  overlay.classList.add("is-open");
  document.body.classList.add("zoom-mode");
}

function closeZoomOverlay() {
  const overlay = document.getElementById("cardZoomOverlay");
  if (!overlay) return;
  overlay.classList.remove("is-open");
  document.body.classList.remove("zoom-mode");
  zoomState.activeSource = null;
}

function initCardZoom() {
  const selectors = [".insight-card", ".stat-card"];
  document.querySelectorAll(selectors.join(",")).forEach((card) => {
    if (HAS_DASHBOARD_INSIGHTS_MODAL) {
      card.classList.add("dashboard-modal-card-trigger");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "Open insights and recommendations");
      return;
    }

    if (card.dataset.zoomBound === "true") return;
    card.dataset.zoomBound = "true";
    card.classList.add("zoomable-card");
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Expand card");

    card.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("button, a, input, select, label")) return;
      openZoomOverlay(card);
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openZoomOverlay(card);
      }
    });
  });
}

function renderInsightCardsInto(containerId, title, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!Array.isArray(items) || !items.length) {
    container.innerHTML = `
      <article class="insight-recommendation-card panel-blue card border-0 shadow-sm">
        <h3>${escapeHtml(title)}</h3>
        <div class="insight-detail-list">
          <div class="insight-detail-item">
            <span class="insight-detail-label">Status</span>
            <p>No qualifying data is available for the current filter combination.</p>
          </div>
        </div>
      </article>
    `;
    return;
  }

  container.innerHTML = `
    <article class="insight-recommendation-card panel-blue card border-0 shadow-sm">
      <h3>${escapeHtml(title)}</h3>
      <div class="insight-detail-list">
        ${items
          .map(
            (item) => `
              <div class="insight-detail-item">
                <span class="insight-detail-label">${escapeHtml(item.label || "Insight")}</span>
                <p>${escapeHtml(item.text || "")}</p>
              </div>
            `
          )
          .join("")}
      </div>
    </article>
  `;
}

function renderInsightCardCollection(containerId, records, emptyTitle) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!Array.isArray(records) || !records.length) {
    renderInsightCardsInto(containerId, emptyTitle, []);
    return;
  }

  container.innerHTML = records
    .map(
      (record) => `
        <article class="insight-recommendation-card panel-blue card border-0 shadow-sm">
          <h3>${escapeHtml(record.title || "Insight")}</h3>
          <div class="insight-detail-list">
            ${(record.items || [])
              .map(
                (item) => `
                  <div class="insight-detail-item">
                    <span class="insight-detail-label">${escapeHtml(item.label || "Insight")}</span>
                    <p>${escapeHtml(item.text || "")}</p>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
      `
    )
    .join("");
}

function getStaticInsightsLibrary() {
  return window.DASHBOARD_STATIC_INSIGHTS_CONTENT || null;
}

function getStaticInsightsContextBadges() {
  const dateScope = getCurrentDateScopeInfo();
  return [
    dateScope.label,
    state.city === "All" ? "All Branches" : state.city,
    state.channel === "All" ? "All Channels" : state.channel
  ];
}

function getInsightsLibrary() {
  return window.DASHBOARD_INSIGHTS_RECOMMENDATIONS || null;
}

function buildStaticInsightPayload(options = {}) {
  const library = getStaticInsightsLibrary();
  if (!library) return null;

  const subjectKey = options.subjectKey || getActiveInsightsSubjectKey();
  const subject = library.subjects?.[subjectKey] || null;
  const fallbackGroupName = subject?.group || getActiveChartGroup();
  const groupName = options.groupName || fallbackGroupName;
  const group = library.groups?.[groupName] || null;
  const groupSubjects = (group?.subjects || [])
    .map((key) => ({ key, record: library.subjects?.[key] || null }))
    .filter((entry) => entry.record);

  if (options.collectionMode === "group") {
    return {
      title: group?.title || groupName || "Insights",
      summary:
        group?.summary || "Curated insights and recommendations aligned with the active dashboard section.",
      timeframeView: "dashboard",
      contextBadges: getStaticInsightsContextBadges(),
      insightCards: groupSubjects.map(({ record }) => ({
        title: record.title,
        items: record.insights || []
      })),
      recommendationCards: groupSubjects.map(({ record }) => ({
        title: record.title,
        items: record.recommendations || []
      }))
    };
  }

  if (!subject) return null;

  return {
    title: subject.title,
    summary: `${subject.title} presentation notes for the active dashboard context.`,
    timeframeView: "dashboard",
    contextBadges: getStaticInsightsContextBadges(),
    insights: subject.insights || [],
    recommendations: subject.recommendations || [],
    subjectKey
  };
}

function buildDynamicGroupInsightPayload(options = {}) {
  if (!insightsEngine?.generatePayload) return null;

  const library = getInsightsLibrary();
  const groupName = options.groupName || getActiveChartGroup();
  const subjectKeys = library?.chartGroups?.[groupName] || [];
  if (!Array.isArray(subjectKeys) || !subjectKeys.length) return null;

  const transactions = getTransactions();
  const records = subjectKeys
    .map((subjectKey) =>
      insightsEngine.generatePayload({
        transactions,
        state,
        subjectKey,
        subjectLabel: SUBJECT_KEY_TO_LABEL[subjectKey] || groupName
      })
    )
    .filter(Boolean);

  if (!records.length) return null;

  const dateScope = getCurrentDateScopeInfo();
  return {
    title: groupName,
    summary: `${groupName} insights for ${dateScope.label}, built from the active dashboard data.`,
    timeframeView: "dashboard",
    contextBadges: getStaticInsightsContextBadges(),
    insightCards: records.map((record) => ({
      title: record.title,
      items: record.insights || []
    })),
    recommendationCards: records.map((record) => ({
      title: record.title,
      items: record.recommendations || []
    }))
  };
}

function getDashboardInsightPayload(options = {}) {
  const subjectKey = options.subjectKey || getActiveInsightsSubjectKey();
  if (options.collectionMode === "group") {
    const dynamicGroupPayload = buildDynamicGroupInsightPayload(options);
    if (dynamicGroupPayload) return dynamicGroupPayload;
  }

  const dynamicPayload = insightsEngine?.generatePayload
    ? insightsEngine.generatePayload({
        transactions: getTransactions(),
        state,
        subjectKey,
        subjectLabel: options.subjectLabel || SUBJECT_KEY_TO_LABEL[subjectKey] || getActiveChartLabel()
      })
    : null;
  if (dynamicPayload) return dynamicPayload;

  return buildStaticInsightPayload(options);
}

window.getDashboardInsightPayload = getDashboardInsightPayload;

function renderInsightsWorkspace() {
  if (!IS_INSIGHTS_PAGE) return;

  const titleEl = document.getElementById("liveInsightsTitle");
  const introEl = document.getElementById("liveInsightsIntro");
  const badges = document.getElementById("liveInsightsBadges");
  const payload = getDashboardInsightPayload({
    collectionMode: "group",
    groupName: getActiveChartGroup()
  });

  if (titleEl) {
    titleEl.textContent = `${payload?.title || "Dashboard"} Insight & Reco`;
  }
  if (introEl) {
    introEl.textContent = payload?.summary || "Curated recommendations will appear here as filters change.";
  }
  if (badges) {
    badges.innerHTML = (payload?.contextBadges || [])
      .map((badge) => `<span class="badge text-bg-light">${escapeHtml(badge)}</span>`)
      .join("");
  }

  renderInsightCardCollection("pageInsightsGrid", payload?.insightCards || [], `${payload?.title || "Dashboard"} Insights`);
  renderInsightCardCollection(
    "pageRecommendationsGrid",
    payload?.recommendationCards || [],
    `${payload?.title || "Dashboard"} Recommendations`
  );
}

function renderAll() {
  const allTransactions = getTransactions();
  normalizeDashboardState(allTransactions);
  const filtered = filterTransactions(allTransactions);
  initDateRangeInputs();
  saveDashboardState();
  setKpis(filtered);
  updateChartSubtitles();
  updateDashboardSections();
  renderInsightDonut("paymentRevenueBars", aggregateBy(filtered, "paymentMethod", "salesRevenue"), {
    centerLabel: "Revenue",
    className: "payment-methods-chart"
  });
  renderTopProductsChart(aggregateBy(filtered, "product", "salesRevenue"));
  renderInsightDonut("statusTransactionsBars", aggregateBy(filtered, "status", "count"), {
    centerLabel: "Orders",
    centerValue: (value) => Math.round(value).toLocaleString("en-US"),
    valueFormatter: (value) => Math.round(value).toLocaleString("en-US")
  });
  renderRevenueByCategoryChart(aggregateBy(filtered, "category", "salesRevenue"), {
    fillEndColor: "#c13d6f"
  });
  renderInsightSideBars(
    "customerTypeDiscountBars",
    aggregateBy(filtered, "customerType", "discountAmount").filter(([label]) => label !== "Regular"),
    {
      fillEndColor: "rgba(247, 209, 152, 1)",
      labelFormatter: (label) => {
        const discountMap = {
          Student: "10%",
          Senior: "20%",
          PWD: "20%"
        };
        return discountMap[label] ? `${label} (${discountMap[label]})` : label;
      }
    }
  );
  renderInsightSideBars("salesChannelBars", aggregateBy(filtered, "salesChannel", "salesRevenue"), {
    fillEndColor: "rgba(247, 209, 152, 1)"
  });
  renderWeekdayLine(filtered);
  renderMonthlyTransactions(filtered);
  renderCityPie(filtered);
  syncCategoryViews();
  syncSingleChartView();
  decorateDashboardModalTriggers();
  renderInsightsWorkspace();
  initCardZoom();
  syncZoomOverlayContent();
  if (typeof window.refreshDashboardInsightsModal === "function") {
    window.refreshDashboardInsightsModal();
  }
}

function initFilters() {
  const allTransactions = getTransactions();
  normalizeDashboardState(allTransactions);
  const years = [
    ALL_YEARS,
    ...(insightsEngine?.getAvailableYears ? insightsEngine.getAvailableYears(allTransactions) : uniqueYears(allTransactions))
      .slice()
      .sort((a, b) => Number(b) - Number(a))
  ];
  const months = ["All", ...MONTHS];
  const cities = ["All", ...uniqueCities(allTransactions)];
  const channels = ["All", ...uniqueChannels(allTransactions)];

  renderFilterButtons("yearFilter", years, state.year, (value) => {
    state.year = value;
    normalizeDashboardState(allTransactions);
    initFilters();
    renderAll();
  });

  renderFilterButtons("monthFilter", months, state.month, (value) => {
    state.month = value;
    normalizeDashboardState(allTransactions);
    initFilters();
    renderAll();
  }, "chip-btn month-chip");

  renderFilterButtons("cityFilter", cities, state.city, (value) => {
    state.city = value;
    initFilters();
    renderAll();
  });

  renderFilterButtons("channelFilter", channels, state.channel, (value) => {
    state.channel = value;
    initFilters();
    renderAll();
  });

  renderFilterButtons(
    "insightChartFilter",
    ["Sales Performance", "Customer Insights", "Product Performance"],
    getActiveChartLabel(),
    (value) => {
      state.dashboardChartGroup = value;
      setInsightsChartFromGroup(value);
      initFilters();
      renderAll();
    }
  );
}

window.addEventListener("storage", () => {
  Object.assign(state, loadDashboardState());
  initFilters();
  renderAll();
});

async function initDashboardApp() {
  await hydrateTransactions();
  Object.assign(state, loadDashboardState());
  initSidebar();
  initRefreshButton();
  initFullscreenButton();
  initPresentationMode();
  initResetViewButton();
  initInsightsViewButton();
  initDashboardModalInteractions();
  renderDataSourceStatus();
  initFilters();
  initDateRangeInputs();
  renderAll();
  initLoadingState();
}

initDashboardApp();
