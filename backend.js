const DASHBOARD_DISCOUNT_RULES = Object.freeze({
  Senior: 0.2,
  PWD: 0.2,
  Student: 0.1,
  Regular: 0
});
const DASHBOARD_STATUS_VALUES = Object.freeze(["Completed", "Cancelled", "Refunded"]);
const DASHBOARD_CHANNEL_VALUES = Object.freeze(["Physical Store", "Online Store"]);
const DASHBOARD_PAYMENT_METHODS = Object.freeze(["Cash", "GCash", "Transfer"]);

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

window.DashboardBackend = {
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
  getDiscountRate,
  calculateTransactionTotals
};
