const STORAGE_KEY = "businessSalesDashboardDataV7";
const PRESENTATION_MODE_KEY = "dashboardPresentationModeV1";
const backend = window.DashboardBackend;
const periodSelect = document.getElementById("periodSelect");
const refreshPivotButton = document.getElementById("refreshPivotButton");
const DASHBOARD_YEAR = "2024";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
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
    cost: Number(tx.cost) || 0,
    grossProfit: Number(tx.grossProfit) || 0,
    profitMargin: Number(tx.profitMargin) || 0,
    branch: backend.normalizeBranch(tx.branch),
    employee: backend.normalizeTextValue(tx.employee),
    customerName: backend.normalizeTextValue(tx.customerName),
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

function sanitizeTransactions(rows) {
  return (Array.isArray(rows) ? rows : [])
    .map(normalizeTransaction)
    .filter((tx) => String(tx.date || "").startsWith(`${DASHBOARD_YEAR}-`));
}

function getSeedData() {
  if (
    typeof DEFAULT_DASHBOARD_DATA === "object" &&
    DEFAULT_DASHBOARD_DATA &&
    Array.isArray(DEFAULT_DASHBOARD_DATA.transactions)
  ) {
    return {
      transactions: sanitizeTransactions(DEFAULT_DASHBOARD_DATA.transactions)
    };
  }
  return { transactions: [] };
}

function getDashboardData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = getSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) {
      const seed = getSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    if (!parsed.transactions.length) {
      const seed = getSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const sanitized = sanitizeTransactions(parsed.transactions);
    if (!sanitized.length) {
      const seed = getSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    if (sanitized.length !== parsed.transactions.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions: sanitized }));
    }
    return {
      transactions: sanitized
    };
  } catch {
    const seed = getSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function initSidebar() {
  const toggle = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("sidebar");
  if (!toggle || !sidebar) return;

  toggle.addEventListener("click", () => {
    if (window.innerWidth <= 980) {
      document.body.classList.toggle("sidebar-open");
      return;
    }
    document.body.classList.toggle("sidebar-collapsed");
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) {
      document.body.classList.remove("sidebar-open");
    }
  });

  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 980) {
        document.body.classList.remove("sidebar-open");
      }
    });
  });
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
  const saved = localStorage.getItem(PRESENTATION_MODE_KEY) === "1";
  applyPresentationMode(saved);
  if (!btn) return;
  btn.addEventListener("click", () => {
    const next = !document.body.classList.contains("presentation-mode");
    applyPresentationMode(next);
    localStorage.setItem(PRESENTATION_MODE_KEY, next ? "1" : "0");
  });
}

function initResetViewButton() {
  const btn = document.getElementById("resetViewButton");
  if (!btn) return;
  btn.addEventListener("click", () => {
    periodSelect.value = "30";
    const rowSelect = document.getElementById("pivotRows");
    const valueSelect = document.getElementById("pivotValues");
    if (rowSelect) rowSelect.value = "category";
    if (valueSelect) valueSelect.value = "salesRevenue";
    renderPivotTable();
  });
}

function initRefreshButton() {
  if (!refreshPivotButton) return;
  refreshPivotButton.addEventListener("click", () => {
    window.location.reload();
  });
}

function getAnchorDate(transactions) {
  let latest = null;
  for (const tx of transactions) {
    const d = new Date(tx.date);
    if (Number.isNaN(d.getTime())) continue;
    d.setHours(12, 0, 0, 0);
    if (!latest || d > latest) latest = d;
  }
  if (!latest) {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  }
  return latest;
}

function toDateOnlyString(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function filterByPeriod(transactions, days) {
  const anchor = getAnchorDate(transactions);
  const start = toDateOnlyString(addDays(anchor, -(days - 1)));
  const end = toDateOnlyString(anchor);
  return transactions.filter((tx) => tx.date >= start && tx.date <= end);
}

function formatPivotValue(metric, value) {
  if (metric === "salesRevenue" || metric === "discountAmount" || metric === "grossProfit" || metric === "cost") {
    return formatCurrency(value);
  }
  if (metric === "orders") return Math.round(value).toLocaleString("en-US");
  return Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function renderPivotTable() {
  const rowSelect = document.getElementById("pivotRows");
  const valueSelect = document.getElementById("pivotValues");
  const body = document.getElementById("pivotTableBody");
  const rowHeading = document.getElementById("pivotRowHeading");
  const valueHeading = document.getElementById("pivotValueHeading");
  if (!rowSelect || !valueSelect || !body || !rowHeading || !valueHeading) return;

  const rowKey = rowSelect.value;
  const valueKey = valueSelect.value;
  const data = getDashboardData();
  const transactions = filterByPeriod(data.transactions, Number(periodSelect.value));

  const rowLabels = {
    category: "Category",
    branch: "Branch/Location",
    paymentMethod: "Payment Method",
    employee: "Employee/Cashier",
    customerType: "Customer Type",
    salesChannel: "Sales Channel",
    status: "Status",
    product: "Product"
  };

  const valueLabels = {
    salesRevenue: "Sales Revenue",
    discountAmount: "Discount Amount",
    grossProfit: "Gross Profit",
    cost: "Cost",
    quantity: "Quantity",
    orders: "Orders"
  };

  rowHeading.textContent = rowLabels[rowKey] || "Group";
  valueHeading.textContent = valueLabels[valueKey] || "Value";

  const grouped = new Map();
  for (const tx of transactions) {
    const group = String(tx[rowKey] || "Unknown");
    if (!grouped.has(group)) grouped.set(group, 0);

    let add = 0;
    if (valueKey === "orders") add = 1;
    else add = Number(tx[valueKey]) || 0;

    grouped.set(group, grouped.get(group) + add);
  }

  const rows = [...grouped.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50);
  const total = rows.reduce((sum, item) => sum + item[1], 0);
  const topGroup = rows[0]?.[0] || "-";
  const pivotGroups = document.getElementById("pivotKpiGroups");
  const pivotValue = document.getElementById("pivotKpiValue");
  const pivotTopGroup = document.getElementById("pivotKpiTopGroup");
  if (pivotGroups) pivotGroups.textContent = rows.length.toLocaleString("en-US");
  if (pivotValue) pivotValue.textContent = formatPivotValue(valueKey, total);
  if (pivotTopGroup) pivotTopGroup.textContent = topGroup;

  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="3" class="empty-state">No data for selected options.</td></tr>`;
    return;
  }

  body.innerHTML = rows
    .map(([group, value]) => {
      const share = total > 0 ? (value / total) * 100 : 0;
      return `
        <tr>
          <td>${escapeHtml(group)}</td>
          <td>${escapeHtml(formatPivotValue(valueKey, value))}</td>
          <td>${share.toFixed(1)}%</td>
        </tr>
      `;
    })
    .join("");
}

periodSelect.addEventListener("change", renderPivotTable);
document.getElementById("pivotRows")?.addEventListener("change", renderPivotTable);
document.getElementById("pivotValues")?.addEventListener("change", renderPivotTable);
window.addEventListener("storage", renderPivotTable);

initSidebar();
initRefreshButton();
initPresentationMode();
initResetViewButton();
renderPivotTable();
initLoadingState();
