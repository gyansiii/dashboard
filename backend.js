const DASHBOARD_SUPPORTED_YEARS = Object.freeze(["2023", "2024", "2025"]);
const DASHBOARD_DEFAULT_YEAR = DASHBOARD_SUPPORTED_YEARS[DASHBOARD_SUPPORTED_YEARS.length - 1];
const DASHBOARD_DISCOUNT_RULES = Object.freeze({
  Senior: 0.2,
  PWD: 0.2,
  Student: 0.1,
  Regular: 0
});
const DASHBOARD_STATUS_VALUES = Object.freeze(["Completed", "Cancelled", "Refunded"]);
const DASHBOARD_CHANNEL_VALUES = Object.freeze(["Physical Store", "Online Store"]);
const DASHBOARD_PAYMENT_METHODS = Object.freeze(["Cash", "GCash", "Transfer"]);
const DASHBOARD_DATA_DB_NAME = "businessSalesDashboardDbV1";
const DASHBOARD_DATA_STORE_NAME = "datasets";
let dashboardDataDbPromise = null;

function normalizeTextValue(value, fallback = "") {
  const normalized = String(value || "")
    .trim()
    .replace(/\s+/g, " ");
  return normalized || fallback;
}

function getDiscountRate(customerType) {
  return DASHBOARD_DISCOUNT_RULES[normalizeTextValue(customerType)] ?? DASHBOARD_DISCOUNT_RULES.Regular;
}

function normalizeCustomerType(customerType) {
  const value = normalizeTextValue(customerType);
  return Object.prototype.hasOwnProperty.call(DASHBOARD_DISCOUNT_RULES, value) ? value : "Regular";
}

function normalizeStatus(status) {
  const value = normalizeTextValue(status);
  const normalized = value.toLowerCase();
  if (normalized === "completed") return "Completed";
  if (normalized === "cancelled" || normalized === "canceled") return "Cancelled";
  if (normalized === "refunded") return "Refunded";
  return value || "Completed";
}

function normalizeSalesChannel(channel) {
  const value = normalizeTextValue(channel, "Physical Store");
  const normalized = value.toLowerCase();
  if (normalized === "online" || normalized === "online store") return "Online Store";
  if (["physical store", "store", "in-store", "instore"].includes(normalized)) return "Physical Store";
  return value;
}

function normalizePaymentMethod(method) {
  const value = normalizeTextValue(method, "Unknown");
  const normalized = value.toLowerCase();
  if (normalized === "cash") return "Cash";
  if (normalized === "gcash") return "GCash";
  if (normalized === "transfer" || normalized === "bank transfer") return "Transfer";
  return value;
}

function normalizeBranch(branch) {
  return normalizeTextValue(branch, "Unknown");
}

function getTransactionYear(value) {
  const source = typeof value === "object" && value ? value.date : value;
  const match = String(source || "").match(/^(\d{4})-\d{2}-\d{2}$/);
  return match?.[1] || "";
}

function isSupportedYear(year) {
  return DASHBOARD_SUPPORTED_YEARS.includes(String(year || ""));
}

function clampSupportedYear(year, fallback = DASHBOARD_DEFAULT_YEAR) {
  return isSupportedYear(year) ? String(year) : fallback;
}

function isRevenueBearingStatus(status) {
  return normalizeStatus(status) === "Completed";
}

function calculateTransactionTotals(tx) {
  const quantity = Number(tx.quantity) || 0;
  const unitPrice = Number(tx.unitPrice) || 0;
  const unitCost = Number(tx.unitCost) || 0;
  const customerType = normalizeCustomerType(tx.customerType);
  const discountRate = getDiscountRate(customerType);
  const subtotal = quantity * unitPrice;
  const rawDiscountAmount = subtotal * discountRate;
  const shouldCountRevenue = isRevenueBearingStatus(tx.status);
  const discountAmount = shouldCountRevenue ? rawDiscountAmount : 0;
  const salesRevenue = shouldCountRevenue ? subtotal - discountAmount : 0;
  const cost = shouldCountRevenue ? quantity * unitCost : 0;
  const grossProfit = salesRevenue - cost;
  const profitMargin = salesRevenue > 0 ? grossProfit / salesRevenue : 0;

  return {
    quantity,
    unitPrice,
    unitCost,
    customerType,
    discountRate,
    discountAmount,
    salesRevenue,
    cost,
    grossProfit,
    profitMargin
  };
}

function supportsIndexedDb() {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function openDashboardDataDb() {
  if (!supportsIndexedDb()) return Promise.resolve(null);
  if (dashboardDataDbPromise) return dashboardDataDbPromise;

  dashboardDataDbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DASHBOARD_DATA_DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DASHBOARD_DATA_STORE_NAME)) {
        db.createObjectStore(DASHBOARD_DATA_STORE_NAME, { keyPath: "key" });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  }).catch((error) => {
    dashboardDataDbPromise = null;
    throw error;
  });

  return dashboardDataDbPromise;
}

async function loadStoredDataset(key) {
  const db = await openDashboardDataDb();
  if (!db) return null;

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(DASHBOARD_DATA_STORE_NAME, "readonly");
    const store = transaction.objectStore(DASHBOARD_DATA_STORE_NAME);
    const request = store.get(String(key || ""));

    request.onsuccess = () => {
      resolve(request.result?.value ?? null);
    };
    request.onerror = () => {
      reject(request.error);
    };
  });
}

async function saveStoredDataset(key, value) {
  const db = await openDashboardDataDb();
  if (!db) return false;

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(DASHBOARD_DATA_STORE_NAME, "readwrite");
    const store = transaction.objectStore(DASHBOARD_DATA_STORE_NAME);
    const request = store.put({
      key: String(key || ""),
      value,
      updatedAt: new Date().toISOString()
    });

    request.onsuccess = () => {
      resolve(true);
    };
    request.onerror = () => {
      reject(request.error);
    };
  });
}

async function removeStoredDataset(key) {
  const db = await openDashboardDataDb();
  if (!db) return false;

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(DASHBOARD_DATA_STORE_NAME, "readwrite");
    const store = transaction.objectStore(DASHBOARD_DATA_STORE_NAME);
    const request = store.delete(String(key || ""));

    request.onsuccess = () => {
      resolve(true);
    };
    request.onerror = () => {
      reject(request.error);
    };
  });
}

window.DashboardBackend = {
  SUPPORTED_YEARS: DASHBOARD_SUPPORTED_YEARS,
  DEFAULT_YEAR: DASHBOARD_DEFAULT_YEAR,
  DISCOUNT_RULES: DASHBOARD_DISCOUNT_RULES,
  CUSTOMER_TYPES: Object.keys(DASHBOARD_DISCOUNT_RULES),
  STATUS_VALUES: DASHBOARD_STATUS_VALUES,
  SALES_CHANNEL_VALUES: DASHBOARD_CHANNEL_VALUES,
  PAYMENT_METHODS: DASHBOARD_PAYMENT_METHODS,
  normalizeTextValue,
  normalizeCustomerType,
  normalizeStatus,
  normalizeSalesChannel,
  normalizePaymentMethod,
  normalizeBranch,
  getTransactionYear,
  isSupportedYear,
  clampSupportedYear,
  getDiscountRate,
  calculateTransactionTotals,
  storage: {
    supportsIndexedDb,
    open: openDashboardDataDb,
    loadDataset: loadStoredDataset,
    saveDataset: saveStoredDataset,
    removeDataset: removeStoredDataset
  }
};
