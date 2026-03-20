const STORAGE_KEY = "businessSalesDashboardDataV7";
const PRESENTATION_MODE_KEY = "dashboardPresentationModeV1";
const backend = window.DashboardBackend;
const tableBody = document.getElementById("editorTableBody");
const countLabel = document.getElementById("editorCount");
const resetButton = document.getElementById("resetDataButton");
const addRowButton = document.getElementById("addRowButton");
const saveChangesButton = document.getElementById("saveChangesButton");
const saveStatus = document.getElementById("saveStatus");
const prevPageButton = document.getElementById("prevPageButton");
const nextPageButton = document.getElementById("nextPageButton");
const pageIndicator = document.getElementById("pageIndicator");
const paginationSummary = document.getElementById("paginationSummary");
const pageSizeSelect = document.getElementById("pageSizeSelect");
const refreshEditorButton = document.getElementById("refreshEditorButton");

const pagingState = {
  page: 1,
  pageSize: Number(pageSizeSelect?.value) || 25
};

const editorState = {
  transactions: [],
  dirty: false,
  lastSavedAt: null
};
const DASHBOARD_YEAR = "2024";

const COLUMNS = [
  { key: "date", type: "date" },
  { key: "transactionId", type: "text" },
  { key: "product", type: "text" },
  { key: "category", type: "text" },
  { key: "quantity", type: "number", step: "1" },
  { key: "unitPrice", type: "number", step: "0.01" },
  { key: "unitCost", type: "number", step: "0.01" },
  { key: "discountRate", type: "number", step: "0.0001", readOnly: true },
  { key: "discountAmount", type: "number", step: "0.01", readOnly: true },
  { key: "salesRevenue", type: "number", step: "0.01", readOnly: true },
  { key: "cost", type: "number", step: "0.01", readOnly: true },
  { key: "grossProfit", type: "number", step: "0.01", readOnly: true },
  { key: "profitMargin", type: "number", step: "0.0001", readOnly: true },
  { key: "branch", type: "text" },
  { key: "employee", type: "text" },
  { key: "customerName", type: "text" },
  { key: "customerType", type: "text" },
  { key: "salesChannel", type: "text" },
  { key: "paymentMethod", type: "text" },
  { key: "status", type: "text" }
];

const SELECT_FIELD_KEYS = new Set([
  "product",
  "category",
  "branch",
  "customerType",
  "salesChannel",
  "paymentMethod",
  "status"
]);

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
  return recalcRow(normalized);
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

function saveDashboardData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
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
    pagingState.page = 1;
    pagingState.pageSize = 25;
    if (pageSizeSelect) pageSizeSelect.value = "25";
    renderTable();
  });
}

function initRefreshButton() {
  if (!refreshEditorButton) return;
  refreshEditorButton.addEventListener("click", () => {
    window.location.reload();
  });
}

function formatCellValue(row, key) {
  if (["quantity", "unitPrice", "unitCost", "discountRate", "discountAmount", "salesRevenue", "cost", "grossProfit", "profitMargin"].includes(key)) {
    const num = Number(row[key]) || 0;
    if (key === "quantity") return String(Math.round(num));
    if (key === "discountRate" || key === "profitMargin") return num.toFixed(4);
    return num.toFixed(2);
  }
  return String(row[key] || "");
}

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function uniqueOptions(rows, key) {
  const values = new Set();
  for (const row of rows) {
    const value = String(row[key] || "").trim();
    if (value) values.add(value);
  }
  return [...values].sort((a, b) => a.localeCompare(b));
}

function getSelectOptions(rows) {
  const options = {};
  for (const key of SELECT_FIELD_KEYS) {
    if (key === "customerType") {
      options[key] = [...backend.CUSTOMER_TYPES];
      continue;
    }
    if (key === "salesChannel") {
      options[key] = [...backend.SALES_CHANNEL_VALUES];
      continue;
    }
    if (key === "paymentMethod") {
      options[key] = [...backend.PAYMENT_METHODS];
      continue;
    }
    if (key === "status") {
      options[key] = [...backend.STATUS_VALUES];
      continue;
    }
    options[key] = uniqueOptions(rows, key);
  }
  return options;
}

function getProductDefaults(rows, excludeIndex = -1) {
  const map = new Map();
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (index === excludeIndex) continue;
    const product = String(row.product || "").trim();
    if (!product || map.has(product)) continue;
    map.set(product, {
      category: String(row.category || ""),
      unitPrice: Number(row.unitPrice) || 0,
      unitCost: Number(row.unitCost) || 0
    });
  }
  return map;
}

function setRowFieldInDom(tr, key, value) {
  const el = tr.querySelector(`[data-key="${key}"]`);
  if (!el) return;
  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) {
    el.value = value;
  }
}

function nextTransactionId(transactions) {
  let max = 0;
  for (const tx of transactions) {
    const match = String(tx.transactionId).match(/(\d+)/);
    if (!match) continue;
    const num = Number(match[1]);
    if (Number.isFinite(num) && num > max) max = num;
  }
  return `MB${String(max + 1).padStart(6, "0")}`;
}

function recalcRow(row) {
  const totals = backend.calculateTransactionTotals(row);
  row.quantity = totals.quantity;
  row.unitPrice = totals.unitPrice;
  row.unitCost = totals.unitCost;
  row.customerType = totals.customerType;
  row.discountRate = totals.discountRate;
  row.discountAmount = totals.discountAmount;
  row.salesRevenue = totals.salesRevenue;
  row.cost = totals.cost;
  row.grossProfit = totals.grossProfit;
  row.profitMargin = totals.profitMargin;
  return row;
}

function syncComputedFields(tr, row) {
  ["discountRate", "discountAmount", "salesRevenue", "cost", "grossProfit", "profitMargin"].forEach((key) => {
    setRowFieldInDom(tr, key, formatCellValue(row, key));
  });
}

function updateSaveStatus() {
  if (!saveStatus || !saveChangesButton) return;
  if (editorState.dirty) {
    saveStatus.textContent = "Unsaved changes";
    saveStatus.classList.add("pending");
    saveChangesButton.disabled = false;
    return;
  }
  const time = editorState.lastSavedAt
    ? editorState.lastSavedAt.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : null;
  saveStatus.textContent = time ? `Saved at ${time}` : "All changes saved";
  saveStatus.classList.remove("pending");
  saveChangesButton.disabled = true;
}

function setDirty(value) {
  editorState.dirty = value;
  updateSaveStatus();
}

function renderTable() {
  const rows = editorState.transactions;
  const selectOptions = getSelectOptions(rows);
  const totalRows = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pagingState.pageSize));
  if (pagingState.page > totalPages) pagingState.page = totalPages;
  if (pagingState.page < 1) pagingState.page = 1;

  const start = (pagingState.page - 1) * pagingState.pageSize;
  const end = start + pagingState.pageSize;
  const pageRows = rows.slice(start, end);
  countLabel.textContent = `${rows.length} records`;

  tableBody.innerHTML = pageRows
    .map((row, pageIndex) => {
      const rowIndex = start + pageIndex;
      const cells = COLUMNS.map((col) => {
        if (col.readOnly) {
          const step = col.step ? `step="${col.step}"` : "";
          return `<td><input class="grid-input" data-row="${rowIndex}" data-key="${col.key}" type="${col.type}" ${step} readonly value="${escapeAttr(formatCellValue(row, col.key))}" /></td>`;
        }

        if (SELECT_FIELD_KEYS.has(col.key)) {
          const currentValue = String(row[col.key] || "");
          const values = selectOptions[col.key] || [];
          const optionTags = [
            `<option value=""></option>`,
            ...values.map((value) => {
              const selected = value === currentValue ? "selected" : "";
              return `<option value="${escapeAttr(value)}" ${selected}>${escapeAttr(value)}</option>`;
            })
          ].join("");
          return `<td><select class="grid-select" data-row="${rowIndex}" data-key="${col.key}">${optionTags}</select></td>`;
        }

        const step = col.step ? `step="${col.step}"` : "";
        return `<td><input class="grid-input" data-row="${rowIndex}" data-key="${col.key}" type="${col.type}" ${step} value="${escapeAttr(formatCellValue(row, col.key))}" /></td>`;
      }).join("");

      return `<tr>${cells}<td><button class="btn btn-sm btn-danger" data-delete-row="${rowIndex}">Delete</button></td></tr>`;
    })
    .join("");

  const startDisplay = totalRows === 0 ? 0 : start + 1;
  const endDisplay = totalRows === 0 ? 0 : Math.min(end, totalRows);
  if (paginationSummary) paginationSummary.textContent = `Showing ${startDisplay}-${endDisplay} of ${totalRows}`;
  if (pageIndicator) pageIndicator.textContent = `Page ${pagingState.page} of ${totalPages}`;
  if (prevPageButton) prevPageButton.disabled = pagingState.page <= 1;
  if (nextPageButton) nextPageButton.disabled = pagingState.page >= totalPages;
}

function persistData() {
  saveDashboardData({ transactions: editorState.transactions.map(normalizeTransaction) });
  editorState.lastSavedAt = new Date();
  setDirty(false);
}

tableBody.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;

  const rowIndex = Number(target.dataset.row);
  const key = target.dataset.key;
  if (!Number.isInteger(rowIndex) || !key) return;
  const row = editorState.transactions[rowIndex];
  if (!row) return;

  if (key === "product") {
    const selectedProduct = target.value;
    row[key] = selectedProduct;
    const defaults = getProductDefaults(editorState.transactions, rowIndex).get(selectedProduct);
    if (defaults) {
      row.category = defaults.category;
      row.unitPrice = defaults.unitPrice;
      row.unitCost = defaults.unitCost;
      recalcRow(row);
    }
  } else if (["quantity", "unitPrice", "unitCost"].includes(key)) {
    row[key] = Number(target.value) || 0;
    recalcRow(row);
  } else {
    row[key] = target.value;
    if (key === "customerType" || key === "status") {
      recalcRow(row);
    }
  }

  setDirty(true);

  if (key === "product") {
    const tr = target.closest("tr");
    if (!tr) return;
    setRowFieldInDom(tr, "category", String(row.category || ""));
    setRowFieldInDom(tr, "unitPrice", formatCellValue(row, "unitPrice"));
    setRowFieldInDom(tr, "unitCost", formatCellValue(row, "unitCost"));
    syncComputedFields(tr, row);
  } else if (["quantity", "unitPrice", "unitCost", "customerType", "status"].includes(key)) {
    const tr = target.closest("tr");
    if (!tr) return;
    if (key === "customerType") {
      setRowFieldInDom(tr, "customerType", row.customerType);
    }
    syncComputedFields(tr, row);
  }
});

tableBody.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;

  const rowIndex = Number(target.dataset.row);
  const key = target.dataset.key;
  if (!Number.isInteger(rowIndex) || !key) return;
  if (!["quantity", "unitPrice", "unitCost"].includes(key)) return;

  const row = editorState.transactions[rowIndex];
  if (!row) return;

  row[key] = Number(target.value) || 0;
  recalcRow(row);
  setDirty(true);

  const tr = target.closest("tr");
  if (!tr) return;
  syncComputedFields(tr, row);
});

tableBody.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const rowIndex = Number(target.dataset.deleteRow);
  if (!Number.isInteger(rowIndex)) return;
  editorState.transactions.splice(rowIndex, 1);
  setDirty(true);
  renderTable();
});

addRowButton.addEventListener("click", () => {
  const today = new Date().toISOString().slice(0, 10);
  const row = recalcRow({
    date: today,
    transactionId: nextTransactionId(editorState.transactions),
    product: "",
    category: "",
    quantity: 1,
    unitPrice: 0,
    unitCost: 0,
    discountRate: 0,
    discountAmount: 0,
    salesRevenue: 0,
    cost: 0,
    grossProfit: 0,
    profitMargin: 0,
    branch: "",
    employee: "",
    customerName: "",
    customerType: "Regular",
    salesChannel: "Physical Store",
    paymentMethod: "Cash",
    status: "Completed"
  });
  editorState.transactions.unshift(row);
  pagingState.page = 1;
  setDirty(true);
  renderTable();
});

resetButton.addEventListener("click", () => {
  editorState.transactions = getSeedData().transactions.map(normalizeTransaction);
  pagingState.page = 1;
  setDirty(true);
  renderTable();
});

saveChangesButton?.addEventListener("click", () => {
  persistData();
});

if (pageSizeSelect) {
  pageSizeSelect.addEventListener("change", () => {
    const next = Number(pageSizeSelect.value);
    pagingState.pageSize = Number.isFinite(next) && next > 0 ? next : 25;
    pagingState.page = 1;
    renderTable();
  });
}

if (prevPageButton) {
  prevPageButton.addEventListener("click", () => {
    pagingState.page -= 1;
    renderTable();
  });
}

if (nextPageButton) {
  nextPageButton.addEventListener("click", () => {
    pagingState.page += 1;
    renderTable();
  });
}

window.addEventListener("beforeunload", (event) => {
  if (!editorState.dirty) return;
  event.preventDefault();
  event.returnValue = "";
});

initSidebar();
initRefreshButton();
initPresentationMode();
initResetViewButton();
editorState.transactions = getDashboardData().transactions.map(normalizeTransaction);
setDirty(false);
renderTable();
initLoadingState();
