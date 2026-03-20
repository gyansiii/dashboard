(function initDashboardInsightsEngine() {
  const backend = window.DashboardBackend || {};
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const DAY_MS = 24 * 60 * 60 * 1000;
  const ALL_YEARS = "All";
  const SUPPORTED_YEARS = backend.SUPPORTED_YEARS || ["2023", "2024", "2025"];
  const DEFAULT_YEAR = backend.DEFAULT_YEAR || SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1] || "2025";

  function parseDateValue(value) {
    const date = value instanceof Date ? new Date(value.getTime()) : new Date(String(value || ""));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function startOfDay(date) {
    const next = parseDateValue(date);
    if (!next) return null;
    next.setHours(0, 0, 0, 0);
    return next;
  }

  function addDays(date, amount) {
    const next = startOfDay(date);
    if (!next) return null;
    next.setDate(next.getDate() + amount);
    return next;
  }

  function startOfMonth(date) {
    const next = startOfDay(date);
    if (!next) return null;
    next.setDate(1);
    return next;
  }

  function endOfMonth(date) {
    const next = startOfMonth(date);
    if (!next) return null;
    next.setMonth(next.getMonth() + 1, 1);
    return next;
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function toDateKey(date) {
    const next = startOfDay(date);
    if (!next) return "";
    return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`;
  }

  function toMonthKey(date) {
    const next = startOfDay(date);
    if (!next) return "";
    return `${next.getFullYear()}-${pad(next.getMonth() + 1)}`;
  }

  function fromMonthKey(monthKey) {
    const match = String(monthKey || "").match(/^(\d{4})-(\d{2})$/);
    if (!match) return null;
    return startOfMonth(new Date(Number(match[1]), Number(match[2]) - 1, 1));
  }

  function formatDateLabel(date) {
    const next = parseDateValue(date);
    if (!next) return "Unknown Date";
    return next.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function formatMonthLabel(monthKey) {
    const match = String(monthKey || "").match(/^(\d{4})-(\d{2})$/);
    if (!match) return "Unknown Month";
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    return new Date(year, month, 1).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);
  }

  function formatNumber(value) {
    return Number(value || 0).toLocaleString("en-US", {
      maximumFractionDigits: 0
    });
  }

  function formatPercent(value, digits = 1) {
    return `${Number(value || 0).toFixed(digits)}%`;
  }

  function safeDivide(value, total) {
    return total > 0 ? value / total : 0;
  }

  function pluralize(word, count) {
    return `${formatNumber(count)} ${word}${count === 1 ? "" : "s"}`;
  }

  function getLibrary() {
    return window.DASHBOARD_INSIGHTS_RECOMMENDATIONS || {
      subjects: {},
      chartGroups: {}
    };
  }

  function getInsightChartKeys() {
    const library = getLibrary();
    return Object.keys(library.subjects || {}).filter((key) => library.subjects[key]?.type === "chart");
  }

  function getChartGroupNames() {
    return Object.keys(getLibrary().chartGroups || {});
  }

  function getDefaultSubjectFromGroup(groupName) {
    const group = getLibrary().chartGroups?.[groupName];
    return Array.isArray(group) && group.length ? group[0] : "monthlyRevenueTrendChart";
  }

  function getSubjectMeta(subjectKey) {
    return getLibrary().subjects?.[subjectKey] || null;
  }

  function isAllYearsSelection(year) {
    return String(year || "") === ALL_YEARS;
  }

  function getAvailableYears(transactions) {
    const discovered = new Set(
      (Array.isArray(transactions) ? transactions : [])
        .map((tx) => backend.getTransactionYear?.(tx) || String(tx?.date || "").slice(0, 4))
        .filter((year) => SUPPORTED_YEARS.includes(String(year || "")))
    );
    const years = SUPPORTED_YEARS.filter((year) => discovered.has(year));
    return years.length ? years : [...SUPPORTED_YEARS];
  }

  function getDataBounds(transactions, year = DEFAULT_YEAR) {
    const dates = (Array.isArray(transactions) ? transactions : []).map((tx) => String(tx?.date || "")).filter(Boolean).sort();
    if (isAllYearsSelection(year)) {
      return {
        min: dates[0] || `${SUPPORTED_YEARS[0]}-01-01`,
        max: dates[dates.length - 1] || `${SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1]}-12-31`
      };
    }

    const yearDates = dates.filter((date) => date.startsWith(`${year}-`));
    return {
      min: yearDates[0] || `${year}-01-01`,
      max: yearDates[yearDates.length - 1] || `${year}-12-31`
    };
  }

  function clampDateValue(value, bounds) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return "";
    const next = String(value);
    const year = bounds?.year || DEFAULT_YEAR;
    if (!isAllYearsSelection(year) && !next.startsWith(`${year}-`)) return "";
    if (bounds?.min && next < bounds.min) return bounds.min;
    if (bounds?.max && next > bounds.max) return bounds.max;
    return next;
  }

  function normalizeState(rawState, transactions) {
    const availableYears = getAvailableYears(transactions);
    const defaults = {
      year: availableYears[availableYears.length - 1] || DEFAULT_YEAR,
      month: "All",
      city: "All",
      channel: "All",
      dashboardChartGroup: "Sales Performance",
      insightsChart: "monthlyRevenueTrendChart",
      dateStart: "",
      dateEnd: ""
    };
    const next = {
      ...defaults,
      ...(rawState || {})
    };
    const requestedYear = String(next.year || "");
    next.year =
      requestedYear === ALL_YEARS || availableYears.includes(requestedYear)
        ? requestedYear || defaults.year
        : availableYears[availableYears.length - 1] || DEFAULT_YEAR;

    const bounds = {
      ...getDataBounds(transactions, next.year),
      year: next.year
    };
    const chartGroups = getChartGroupNames();
    const insightCharts = getInsightChartKeys();
    const branches = ["All", ...new Set((transactions || []).map((tx) => String(tx?.branch || "").trim()).filter(Boolean))];
    const channels = ["All", ...(window.DashboardBackend?.SALES_CHANNEL_VALUES || ["Physical Store", "Online Store"])];

    next.city = next.city === "All" ? "All" : window.DashboardBackend?.normalizeBranch?.(next.city) || next.city;
    next.channel = next.channel === "All" ? "All" : window.DashboardBackend?.normalizeSalesChannel?.(next.channel) || next.channel;
    if (!["All", ...MONTHS].includes(next.month)) next.month = "All";
    if (!branches.includes(next.city)) next.city = "All";
    if (!channels.includes(next.channel)) next.channel = "All";
    if (!chartGroups.includes(next.dashboardChartGroup)) next.dashboardChartGroup = defaults.dashboardChartGroup;
    next.insightsChart = getDefaultSubjectFromGroup(next.dashboardChartGroup);
    if (!insightCharts.includes(next.insightsChart)) next.insightsChart = defaults.insightsChart;

    next.dateStart = clampDateValue(next.dateStart, bounds);
    next.dateEnd = clampDateValue(next.dateEnd, bounds);

    if (next.dateStart && next.dateEnd && next.dateEnd < next.dateStart) {
      next.dateEnd = next.dateStart;
    }

    return next;
  }

  function getDateScopeInfo(rawState, transactions = []) {
    const state = normalizeState(rawState, transactions);
    const year = state.year || DEFAULT_YEAR;
    if (state.dateStart || state.dateEnd) {
      const rangeStart = state.dateStart || state.dateEnd;
      const rangeEnd = state.dateEnd || state.dateStart;
      const start = startOfDay(rangeStart);
      const endInclusive = startOfDay(rangeEnd);
      const isSingleDay = rangeStart === rangeEnd;
      return {
        type: "range",
        label: isSingleDay ? formatDateLabel(rangeStart) : `${formatDateLabel(rangeStart)} to ${formatDateLabel(rangeEnd)}`,
        shortLabel: isSingleDay ? rangeStart : `${rangeStart} to ${rangeEnd}`,
        start,
        endInclusive,
        endExclusive: addDays(endInclusive, 1),
        comparisonLabel: "previous matching range"
      };
    }

    if (state.month !== "All") {
      const monthIndex = MONTHS.indexOf(state.month);
      if (isAllYearsSelection(year)) {
        return {
          type: "monthAllYears",
          label: `${state.month} (All Years)`,
          shortLabel: state.month,
          monthIndex,
          comparisonLabel: "previous month across all years"
        };
      }
      const start = new Date(Number(year), monthIndex, 1);
      return {
        type: "month",
        label: formatMonthLabel(toMonthKey(start)),
        shortLabel: state.month,
        start: startOfMonth(start),
        endInclusive: new Date(Number(year), monthIndex + 1, 0),
        endExclusive: endOfMonth(start),
        comparisonLabel: "previous month"
      };
    }

    if (isAllYearsSelection(year)) {
      const bounds = getDataBounds(transactions, ALL_YEARS);
      const start = startOfDay(bounds.min);
      const endInclusive = startOfDay(bounds.max);
      return {
        type: "allYears",
        label: "All Years",
        shortLabel: "All Years",
        start,
        endInclusive,
        endExclusive: endInclusive ? addDays(endInclusive, 1) : null,
        comparisonLabel: ""
      };
    }

    return {
      type: "year",
      label: `Full Year ${year}`,
      shortLabel: year,
      start: startOfDay(`${year}-01-01`),
      endInclusive: startOfDay(`${year}-12-31`),
      endExclusive: startOfDay(`${Number(year) + 1}-01-01`),
      comparisonLabel: ""
    };
  }

  function getComparisonScopeInfo(scope, rawState, transactions = []) {
    const state = normalizeState(rawState, transactions);
    const year = Number(state.year || DEFAULT_YEAR);
    if (scope.type === "monthAllYears") {
      const previousIndex = (scope.monthIndex + 11) % 12;
      return {
        type: "monthAllYears",
        label: `${MONTHS[previousIndex]} (All Years)`,
        monthIndex: previousIndex
      };
    }
    if (scope.type === "month") {
      const previousStart = new Date(scope.start.getFullYear(), scope.start.getMonth() - 1, 1);
      if (previousStart.getFullYear() !== year) return null;
      return {
        type: "month",
        label: formatMonthLabel(toMonthKey(previousStart)),
        start: startOfMonth(previousStart),
        endInclusive: new Date(previousStart.getFullYear(), previousStart.getMonth() + 1, 0),
        endExclusive: endOfMonth(previousStart)
      };
    }

    if (scope.type === "range") {
      const length = Math.round((scope.endInclusive - scope.start) / DAY_MS) + 1;
      const previousEnd = addDays(scope.start, -1);
      const previousStart = addDays(previousEnd, -(length - 1));
      if (!previousStart) return null;
      if (!isAllYearsSelection(state.year) && previousStart.getFullYear() !== year) return null;
      if (isAllYearsSelection(state.year)) {
        const bounds = getDataBounds(transactions, ALL_YEARS);
        if (toDateKey(previousStart) < bounds.min) return null;
      }
      return {
        type: "range",
        label: length === 1 ? formatDateLabel(previousStart) : `${formatDateLabel(previousStart)} to ${formatDateLabel(previousEnd)}`,
        start: previousStart,
        endInclusive: previousEnd,
        endExclusive: addDays(previousEnd, 1)
      };
    }

    return null;
  }

  function matchesBaseFilters(tx, state) {
    const date = parseDateValue(tx?.date);
    if (!date) return false;
    if (!isAllYearsSelection(state.year) && date.getFullYear() !== Number(state.year || DEFAULT_YEAR)) return false;
    if (state.city !== "All" && tx.branch !== state.city) return false;
    if (state.channel !== "All" && tx.salesChannel !== state.channel) return false;
    return true;
  }

  function matchesScope(tx, scope) {
    const date = parseDateValue(tx?.date);
    if (!date || !scope) return false;
    if (scope.type === "monthAllYears") {
      return date.getMonth() === Number(scope.monthIndex);
    }
    if (!scope.start || !scope.endExclusive) return false;
    return date >= scope.start && date < scope.endExclusive;
  }

  function filterTransactions(transactions, rawState, options = {}) {
    const includeDateScope = options.includeTimeframe !== false && options.includeDateScope !== false;
    const state = normalizeState(rawState, transactions);
    const scope = getDateScopeInfo(state, transactions);
    return (Array.isArray(transactions) ? transactions : []).filter((tx) => {
      if (!matchesBaseFilters(tx, state)) return false;
      if (!includeDateScope) return true;
      return matchesScope(tx, scope);
    });
  }

  function summarizeMetrics(transactions) {
    const rows = Array.isArray(transactions) ? transactions : [];
    const transactionsCount = rows.length;
    const quantity = rows.reduce((sum, tx) => sum + (Number(tx.quantity) || 0), 0);
    const discountAmount = rows.reduce((sum, tx) => sum + (Number(tx.discountAmount) || 0), 0);
    const salesRevenue = rows.reduce((sum, tx) => sum + (Number(tx.salesRevenue) || 0), 0);
    const grossProfit = rows.reduce((sum, tx) => sum + (Number(tx.grossProfit) || 0), 0);
    const avgOrder = transactionsCount > 0 ? salesRevenue / transactionsCount : 0;
    const margin = salesRevenue > 0 ? (grossProfit / salesRevenue) * 100 : 0;
    const completed = rows.filter((tx) => String(tx.status || "").toLowerCase() === "completed").length;
    const cancelled = rows.filter((tx) => String(tx.status || "").toLowerCase() === "cancelled").length;
    const refunded = rows.filter((tx) => String(tx.status || "").toLowerCase() === "refunded").length;
    const onlineRevenue = rows
      .filter((tx) => tx.salesChannel === "Online Store")
      .reduce((sum, tx) => sum + (Number(tx.salesRevenue) || 0), 0);
    return {
      transactions: transactionsCount,
      quantity,
      discountAmount,
      salesRevenue,
      grossProfit,
      avgOrder,
      margin,
      completed,
      cancelled,
      refunded,
      completionRate: transactionsCount > 0 ? (completed / transactionsCount) * 100 : 0,
      cancellationRate: transactionsCount > 0 ? (cancelled / transactionsCount) * 100 : 0,
      refundRate: transactionsCount > 0 ? (refunded / transactionsCount) * 100 : 0,
      discountRate: salesRevenue > 0 ? (discountAmount / salesRevenue) * 100 : 0,
      onlineShare: salesRevenue > 0 ? (onlineRevenue / salesRevenue) * 100 : 0
    };
  }

  function aggregateBy(transactions, key, metric = "count") {
    const map = new Map();
    (Array.isArray(transactions) ? transactions : []).forEach((tx) => {
      const label = String(tx?.[key] || "Unknown");
      const current = map.get(label) || 0;
      const add = metric === "count" ? 1 : Number(tx?.[metric]) || 0;
      map.set(label, current + add);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }

  function aggregateStatsBy(transactions, key) {
    const map = new Map();
    (Array.isArray(transactions) ? transactions : []).forEach((tx) => {
      const label = String(tx?.[key] || "Unknown");
      if (!map.has(label)) {
        map.set(label, {
          label,
          transactions: 0,
          quantity: 0,
          discountAmount: 0,
          salesRevenue: 0,
          grossProfit: 0
        });
      }
      const row = map.get(label);
      row.transactions += 1;
      row.quantity += Number(tx.quantity) || 0;
      row.discountAmount += Number(tx.discountAmount) || 0;
      row.salesRevenue += Number(tx.salesRevenue) || 0;
      row.grossProfit += Number(tx.grossProfit) || 0;
    });

    return [...map.values()]
      .map((row) => ({
        ...row,
        avgOrder: safeDivide(row.salesRevenue, row.transactions),
        margin: row.salesRevenue > 0 ? safeDivide(row.grossProfit, row.salesRevenue) * 100 : 0
      }))
      .sort(
        (a, b) =>
          b.salesRevenue - a.salesRevenue ||
          b.discountAmount - a.discountAmount ||
          b.transactions - a.transactions ||
          a.label.localeCompare(b.label)
      );
  }

  function getTopRow(rows) {
    if (!Array.isArray(rows) || !rows.length) return { label: "No dominant segment", value: 0, share: 0 };
    const total = rows.reduce((sum, [, value]) => sum + value, 0) || 1;
    return {
      label: rows[0][0],
      value: rows[0][1],
      share: (rows[0][1] / total) * 100
    };
  }

  function getFirstStatRow(rows, metricKey = "salesRevenue") {
    return (Array.isArray(rows) ? rows : []).find((row) => getRowMetricValue(row, metricKey) > 0 || row.transactions > 0) || null;
  }

  function getSecondStatRow(rows, metricKey = "salesRevenue") {
    const nonZeroRows = (Array.isArray(rows) ? rows : []).filter(
      (row) => getRowMetricValue(row, metricKey) > 0 || row.transactions > 0
    );
    return nonZeroRows[1] || null;
  }

  function getMetricValue(metrics, metricKey) {
    if (metricKey === "count" || metricKey === "transactions") return metrics.transactions;
    return Number(metrics?.[metricKey]) || 0;
  }

  function getRowMetricValue(row, metricKey) {
    if (!row) return 0;
    if (metricKey === "count" || metricKey === "transactions") return Number(row.transactions) || 0;
    return Number(row?.[metricKey]) || 0;
  }

  function formatMetricValue(metricKey, value) {
    if (["salesRevenue", "discountAmount", "grossProfit", "avgOrder"].includes(metricKey)) {
      return formatCurrency(value);
    }
    if (metricKey === "margin") {
      return formatPercent(value);
    }
    return formatNumber(value);
  }

  function buildMonthlyRevenueSeries(transactions) {
    const series = MONTHS.map((label, index) => ({
      label,
      index,
      value: 0
    }));
    (Array.isArray(transactions) ? transactions : []).forEach((tx) => {
      const date = parseDateValue(tx?.date);
      if (!date) return;
      series[date.getMonth()].value += Number(tx.salesRevenue) || 0;
    });
    return series;
  }

  function buildWeekdayRevenueSeries(transactions) {
    const series = WEEKDAYS.map((label, index) => ({
      label,
      index,
      value: 0
    }));
    (Array.isArray(transactions) ? transactions : []).forEach((tx) => {
      const date = parseDateValue(tx?.date);
      if (!date) return;
      const weekdayIndex = (date.getDay() + 6) % 7;
      series[weekdayIndex].value += Number(tx.salesRevenue) || 0;
    });
    return series;
  }

  function getNonZeroSeries(series) {
    return (Array.isArray(series) ? series : []).filter((item) => item.value > 0);
  }

  function getPeakPoint(series) {
    const rows = getNonZeroSeries(series);
    if (!rows.length) return null;
    return rows.reduce((best, row) => (row.value > best.value ? row : best), rows[0]);
  }

  function getLowPoint(series) {
    const rows = getNonZeroSeries(series);
    if (!rows.length) return null;
    return rows.reduce((best, row) => (row.value < best.value ? row : best), rows[0]);
  }

  function getLatestPoint(series) {
    const rows = getNonZeroSeries(series);
    return rows.length ? rows[rows.length - 1] : null;
  }

  function estimateTicketValue(tx) {
    const quantity = Number(tx?.quantity) || 0;
    const unitPrice = Number(tx?.unitPrice) || 0;
    const discountRate = Number(tx?.discountRate) || 0;
    return quantity * unitPrice * (1 - discountRate);
  }

  function getNonCompletedTransactions(transactions) {
    return (Array.isArray(transactions) ? transactions : []).filter(
      (tx) => String(tx?.status || "").toLowerCase() !== "completed"
    );
  }

  function aggregatePotentialValueBy(transactions, key) {
    const map = new Map();
    (Array.isArray(transactions) ? transactions : []).forEach((tx) => {
      const label = String(tx?.[key] || "Unknown");
      map.set(label, (map.get(label) || 0) + estimateTicketValue(tx));
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }

  function buildTrendSeries(scopeTransactions) {
    return getNonZeroSeries(buildMonthlyRevenueSeries(scopeTransactions));
  }

  function getTrendScenario(series) {
    if (!series.length) return "empty";
    if (series.length === 1) return "average";
    const values = series.map((item) => item.value);
    const first = values[0];
    const last = values[values.length - 1];
    const average = values.reduce((sum, value) => sum + value, 0) / values.length || 1;
    const spread = Math.max(...values) - Math.min(...values);
    const volatility = average > 0 ? spread / average : 0;
    if (volatility >= 0.75) return "volatile";
    if (first > 0 && last >= first * 1.12) return "rising";
    if (first > 0 && last <= first * 0.88) return "falling";
    return "average";
  }

  function buildComparison(activeValue, previousValue) {
    const delta = activeValue - previousValue;
    const deltaPct = previousValue > 0 ? (delta / previousValue) * 100 : activeValue > 0 ? 100 : 0;
    return {
      delta,
      deltaPct
    };
  }

  function describeChange(currentValue, previousValue, previousScope) {
    if (!previousScope) {
      return "with no prior comparison window applied to the current selection";
    }
    if (previousValue <= 0) {
      return currentValue > 0 ? `from a zero baseline in ${previousScope.label}` : `flat versus ${previousScope.label}`;
    }
    const { deltaPct } = buildComparison(currentValue, previousValue);
    if (Math.abs(deltaPct) < 0.1) {
      return `flat versus ${previousScope.label}`;
    }
    return `${deltaPct >= 0 ? "up" : "down"} ${Math.abs(deltaPct).toFixed(1)}% versus ${previousScope.label}`;
  }

  function buildComparisonSentence(metricLabel, currentValue, previousValue, previousScope) {
    if (!previousScope) {
      return `No prior comparison window is active for ${metricLabel.toLowerCase()}.`;
    }
    return `${metricLabel} is ${describeChange(currentValue, previousValue, previousScope)}.`;
  }

  function buildComparisonNote(metricLabel, currentValue, previousValue, previousScope) {
    if (!previousScope) {
      return `no prior ${metricLabel.toLowerCase()} comparison is active`;
    }
    return `${metricLabel.toLowerCase()} is ${describeChange(currentValue, previousValue, previousScope)}`;
  }

  function inferRevenueDriver(metrics, previousMetrics, previousScope) {
    if (!previousScope || !previousMetrics.transactions) {
      return "the current transaction mix rather than a prior-period shift";
    }
    const transactionDelta = buildComparison(metrics.transactions, previousMetrics.transactions).deltaPct;
    const aovDelta = buildComparison(metrics.avgOrder, previousMetrics.avgOrder).deltaPct;
    if (Math.abs(transactionDelta) >= Math.abs(aovDelta) + 3) {
      return transactionDelta >= 0 ? "higher order volume" : "softer transaction flow";
    }
    if (Math.abs(aovDelta) >= Math.abs(transactionDelta) + 3) {
      return aovDelta >= 0 ? "bigger baskets" : "basket-size compression";
    }
    return "a combined shift in traffic and basket size";
  }

  function getSupportingKpiReference(subjectKey, helpers) {
    switch (subjectKey) {
      case "kpiTransactions":
      case "statusTransactionsBars":
        return helpers.statusLeakageRate > 0
          ? `${pluralize("transaction", helpers.metrics.transactions)} are in scope, and ${formatPercent(
              helpers.statusLeakageRate
            )} of them sit in cancelled or refunded statuses.`
          : `${pluralize("transaction", helpers.metrics.transactions)} are in scope, with all visible orders completing cleanly.`;
      case "kpiQuantity":
      case "topProductsRevenueBars":
        return `${formatNumber(helpers.metrics.quantity)} units were sold across ${pluralize(
          "transaction",
          helpers.metrics.transactions
        )}, or ${safeDivide(helpers.metrics.quantity, helpers.metrics.transactions).toFixed(1)} units per order.`;
      case "kpiDiscounts":
      case "customerTypeDiscountBars":
        return `Discounts total ${formatCurrency(helpers.metrics.discountAmount)}, equal to ${formatPercent(
          helpers.metrics.discountRate
        )} of revenue.`;
      case "kpiProfit":
      case "kpiMargin":
      case "revenueByCategoryBars":
        return `Gross profit is ${formatCurrency(helpers.metrics.grossProfit)} on a ${formatPercent(
          helpers.metrics.margin
        )} margin in the current view.`;
      case "kpiAvgOrder":
      case "salesChannelBars":
      case "paymentRevenueBars":
        return `Average order value is ${formatCurrency(helpers.metrics.avgOrder)} across the active revenue base of ${formatCurrency(
          helpers.metrics.salesRevenue
        )}.`;
      case "monthlyRevenueTrendChart":
      case "salesByDayChart":
      case "kpiRevenue":
      default:
        return `Revenue totals ${formatCurrency(helpers.metrics.salesRevenue)} and gross profit totals ${formatCurrency(
          helpers.metrics.grossProfit
        )} for ${helpers.scope.label}.`;
    }
  }

  function buildActiveFocusInsight(meta, activeMetrics, previousMetrics, previousScope, helpers) {
    const activeValue = getMetricValue(activeMetrics, meta.metricKey);
    const previousValue = getMetricValue(previousMetrics, meta.metricKey);
    const changeText = describeChange(activeValue, previousValue, previousScope);
    const peakMonth = helpers.peakMonth;
    const latestMonth = helpers.latestMonth;
    const peakWeekday = helpers.peakWeekday;
    const lowWeekday = helpers.lowWeekday;
    const topBranch = helpers.topBranch;
    const topPayment = helpers.topPayment;
    const topDiscountType = helpers.topDiscountType;
    const topChannel = helpers.topChannel;
    const topProduct = helpers.topProduct;
    const topCategory = helpers.topCategory;

    switch (helpers.subjectKey) {
      case "monthlyRevenueTrendChart":
        return {
          label: "Active Focus",
          text: `${meta.title} is ${formatMetricValue(meta.metricKey, activeValue)} for ${helpers.scope.label}, ${changeText}. ${
            peakMonth ? `${peakMonth.label} is the highest month on the chart at ${formatCurrency(peakMonth.value)}.` : "The chart does not have a visible month peak yet."
          } ${latestMonth ? `${latestMonth.label} is the latest visible bar at ${formatCurrency(latestMonth.value)}.` : ""} ${getSupportingKpiReference(
            helpers.subjectKey,
            helpers
          )}`
        };
      case "salesByDayChart":
        return {
          label: "Active Focus",
          text: `${meta.title} is showing ${peakWeekday ? `${peakWeekday.label} as the strongest day at ${formatCurrency(peakWeekday.value)}` : "limited day-level activity"}${
            lowWeekday ? `, while ${lowWeekday.label} is the weakest active day at ${formatCurrency(lowWeekday.value)}` : ""
          }. Revenue is ${formatCurrency(activeMetrics.salesRevenue)} for the same scope, ${changeText}, and average order value is ${formatCurrency(
            activeMetrics.avgOrder
          )}.`
        };
      case "branchPerformancePie":
        return {
          label: "Active Focus",
          text: `${meta.title} is led by ${topBranch ? `${topBranch.label} with ${formatCurrency(topBranch.salesRevenue)} and ${formatPercent(safeDivide(topBranch.salesRevenue, activeMetrics.salesRevenue) * 100)} of visible revenue` : "no leading branch"}. ${getSupportingKpiReference(
            helpers.subjectKey,
            helpers
          )} ${previousScope ? `The selected metric is ${changeText}.` : ""}`
        };
      case "paymentRevenueBars":
        return {
          label: "Active Focus",
          text: `${meta.title} shows ${topPayment ? `${topPayment.label} leading checkout value at ${formatCurrency(topPayment.salesRevenue)} and ${formatPercent(safeDivide(topPayment.salesRevenue, activeMetrics.salesRevenue) * 100)}` : "no dominant payment method"}. ${getSupportingKpiReference(
            helpers.subjectKey,
            helpers
          )} Online revenue share is ${formatPercent(activeMetrics.onlineShare)} in the same filtered view.`
        };
      case "customerTypeDiscountBars":
        return {
          label: "Active Focus",
          text: `${meta.title} is led by ${topDiscountType ? `${topDiscountType.label} at ${formatCurrency(topDiscountType.discountAmount)} and ${formatPercent(safeDivide(topDiscountType.discountAmount, activeMetrics.discountAmount) * 100)} of all discounts` : "no discount-heavy customer type"}. ${getSupportingKpiReference(
            helpers.subjectKey,
            helpers
          )} Margin is currently ${formatPercent(activeMetrics.margin)}.`
        };
      case "salesChannelBars":
        return {
          label: "Active Focus",
          text: `${meta.title} is currently led by ${topChannel ? `${topChannel.label} with ${formatCurrency(topChannel.salesRevenue)} and an average order value of ${formatCurrency(topChannel.avgOrder)}` : "no dominant channel"}. ${getSupportingKpiReference(
            helpers.subjectKey,
            helpers
          )} ${previousScope ? `Revenue is ${changeText}.` : ""}`
        };
      case "topProductsRevenueBars":
        return {
          label: "Active Focus",
          text: `${meta.title} is led by ${topProduct ? `${topProduct.label} at ${formatCurrency(topProduct.salesRevenue)}` : "no visible hero product"}${
            topCategory ? `, while ${topCategory.label} is the biggest category at ${formatCurrency(topCategory.salesRevenue)}` : ""
          }. ${getSupportingKpiReference(helpers.subjectKey, helpers)} Gross margin is ${formatPercent(activeMetrics.margin)}.`
        };
      case "statusTransactionsBars":
        return {
          label: "Active Focus",
          text: `${meta.title} shows ${formatPercent(activeMetrics.completionRate)} completed orders, with ${pluralize(
            "order",
            activeMetrics.cancelled + activeMetrics.refunded
          )} falling into cancelled or refunded statuses. ${getSupportingKpiReference(helpers.subjectKey, helpers)} Ticket value at risk is ${formatCurrency(
            helpers.lostTicketValue
          )}.`
        };
      case "revenueByCategoryBars":
        return {
          label: "Active Focus",
          text: `${meta.title} is led by ${topCategory ? `${topCategory.label} with ${formatCurrency(topCategory.salesRevenue)} and ${formatPercent(safeDivide(topCategory.salesRevenue, activeMetrics.salesRevenue) * 100)} of visible revenue` : "no leading category"}. ${getSupportingKpiReference(
            helpers.subjectKey,
            helpers
          )} ${topProduct ? `${topProduct.label} is the largest product within that revenue pool.` : ""}`
        };
      default:
        return {
          label: "Active Focus",
          text: `${meta.title} is ${formatMetricValue(meta.metricKey, activeValue)} for ${helpers.scope.label}, ${changeText}. ${
            topBranch ? `${topBranch.label} is the biggest branch contributor at ${formatCurrency(topBranch.salesRevenue)}.` : ""
          } ${topCategory ? `${topCategory.label} leads category revenue at ${formatCurrency(topCategory.salesRevenue)}.` : ""} ${getSupportingKpiReference(
            helpers.subjectKey,
            helpers
          )}`
        };
    }
  }

  function buildKpiStructureInsight(activeMetrics, previousMetrics, previousScope, helpers) {
    const quantityPerOrder = safeDivide(activeMetrics.quantity, activeMetrics.transactions);
    const profitPerOrder = safeDivide(activeMetrics.grossProfit, activeMetrics.transactions);
    return {
      label: "KPI Structure",
      text: `The KPI stack is currently at ${formatCurrency(activeMetrics.salesRevenue)} from ${pluralize(
        "transaction",
        activeMetrics.transactions
      )} and ${formatNumber(activeMetrics.quantity)} units, which equals ${quantityPerOrder.toFixed(1)} units per order, ${formatCurrency(
        activeMetrics.avgOrder
      )} average order value, and ${formatCurrency(profitPerOrder)} gross profit per order. ${buildComparisonSentence(
        "Revenue",
        activeMetrics.salesRevenue,
        previousMetrics.salesRevenue,
        previousScope
      )} ${buildComparisonSentence(
        "Transactions",
        activeMetrics.transactions,
        previousMetrics.transactions,
        previousScope
      )} The move reads more like ${inferRevenueDriver(
        activeMetrics,
        previousMetrics,
        previousScope
      )}. ${helpers.topProduct ? `${helpers.topProduct.label} remains the top product at ${formatCurrency(helpers.topProduct.salesRevenue)}.` : ""}`
    };
  }

  function buildTrendTimingInsight(activeMetrics, helpers) {
    const peakMonth = helpers.peakMonth;
    const lowMonth = helpers.lowMonth;
    const peakWeekday = helpers.peakWeekday;
    const lowWeekday = helpers.lowWeekday;
    const monthGap = peakMonth && lowMonth ? peakMonth.value - lowMonth.value : 0;
    const dayGap = peakWeekday && lowWeekday ? peakWeekday.value - lowWeekday.value : 0;

    if (peakMonth && lowMonth && peakWeekday && lowWeekday) {
      return {
        label: "Trend and Timing",
        text: `The monthly chart peaks in ${peakMonth.label} at ${formatCurrency(peakMonth.value)} and bottoms in ${lowMonth.label} at ${formatCurrency(
          lowMonth.value
        )}, a spread of ${formatCurrency(monthGap)} across the same revenue KPI. At the daily level, ${peakWeekday.label} leads at ${formatCurrency(
          peakWeekday.value
        )} while ${lowWeekday.label} trails at ${formatCurrency(lowWeekday.value)}, leaving a weekday gap of ${formatCurrency(dayGap)}.`
      };
    }

    if (peakWeekday && lowWeekday) {
      return {
        label: "Trend and Timing",
        text: `The active selection is narrow on the monthly chart, so the clearer signal is daily pacing: ${peakWeekday.label} leads at ${formatCurrency(
          peakWeekday.value
        )}, ${lowWeekday.label} is the weakest active day at ${formatCurrency(lowWeekday.value)}, and total revenue for the same view is ${formatCurrency(
          activeMetrics.salesRevenue
        )}.`
      };
    }

    return {
      label: "Trend and Timing",
      text: `Revenue stands at ${formatCurrency(activeMetrics.salesRevenue)} in the current scope, but the active filters do not yet provide enough spread across months or weekdays to isolate a reliable timing pattern.`
    };
  }

  function buildBranchMixInsight(activeMetrics, helpers) {
    const topBranch = helpers.topBranch;
    const secondBranch = helpers.secondBranch;
    if (!topBranch) {
      return {
        label: "Branch Mix",
        text: "Only one branch or no branch-qualified data is available in the current filter state, so branch-share movement cannot be ranked yet."
      };
    }

    const topShare = safeDivide(topBranch.salesRevenue, activeMetrics.salesRevenue) * 100;
    const secondShare = secondBranch ? safeDivide(secondBranch.salesRevenue, activeMetrics.salesRevenue) * 100 : 0;
    const gap = secondBranch ? topBranch.salesRevenue - secondBranch.salesRevenue : topBranch.salesRevenue;
    return {
      label: "Branch Mix",
      text: `${topBranch.label} contributes ${formatCurrency(topBranch.salesRevenue)}, or ${formatPercent(topShare)} of revenue, while ${
        secondBranch
          ? `${secondBranch.label} follows at ${formatCurrency(secondBranch.salesRevenue)} and ${formatPercent(secondShare)}`
          : "no second branch is visible in this selection"
      }. That leaves a branch gap of ${formatCurrency(gap)} against total gross profit of ${formatCurrency(activeMetrics.grossProfit)}.`
    };
  }

  function buildBasketMixInsight(activeMetrics, helpers) {
    const topProduct = helpers.topProduct;
    const secondProduct = helpers.secondProduct;
    const topCategory = helpers.topCategory;
    const secondCategory = helpers.secondCategory;
    if (!topProduct && !topCategory) {
      return {
        label: "Basket Mix",
        text: "The current filter state does not have enough completed sales to identify a leading product or category mix."
      };
    }

    const productShare = topProduct ? safeDivide(topProduct.salesRevenue, activeMetrics.salesRevenue) * 100 : 0;
    const categoryShare = topCategory ? safeDivide(topCategory.salesRevenue, activeMetrics.salesRevenue) * 100 : 0;
    return {
      label: "Basket Mix",
      text: `${topProduct ? `${topProduct.label} is the top product at ${formatCurrency(topProduct.salesRevenue)} and ${formatPercent(productShare)} of revenue.` : ""} ${
        secondProduct ? `${secondProduct.label} is next at ${formatCurrency(secondProduct.salesRevenue)}.` : ""
      } ${topCategory ? `${topCategory.label} leads the category chart at ${formatCurrency(topCategory.salesRevenue)} and ${formatPercent(categoryShare)}.` : ""} ${
        secondCategory ? `${secondCategory.label} is the second-largest category at ${formatCurrency(secondCategory.salesRevenue)}.` : ""
      } With AOV at ${formatCurrency(activeMetrics.avgOrder)} and margin at ${formatPercent(activeMetrics.margin)}, basket growth depends on how much of this mix can be paired into larger tickets.`
    };
  }

  function buildChannelPaymentInsight(activeMetrics, helpers) {
    const topChannel = helpers.topChannel;
    const secondChannel = helpers.secondChannel;
    const topPayment = helpers.topPayment;
    const topPaymentShare = topPayment ? safeDivide(topPayment.salesRevenue, activeMetrics.salesRevenue) * 100 : 0;
    return {
      label: "Channel and Checkout",
      text: `${topChannel ? `${topChannel.label} is the lead channel at ${formatCurrency(topChannel.salesRevenue)} with ${formatCurrency(topChannel.avgOrder)} AOV.` : "No lead channel is visible."} ${
        secondChannel ? `${secondChannel.label} follows at ${formatCurrency(secondChannel.salesRevenue)} with ${formatCurrency(secondChannel.avgOrder)} AOV.` : ""
      } Online share is ${formatPercent(activeMetrics.onlineShare)} of total revenue, and ${
        topPayment
          ? `${topPayment.label} is the leading payment method at ${formatCurrency(topPayment.salesRevenue)} or ${formatPercent(topPaymentShare)} of checkout value.`
          : "no payment method concentration is visible."
      }`
    };
  }

  function buildDiscountMarginInsight(activeMetrics, previousMetrics, previousScope, helpers) {
    const topDiscountType = helpers.topDiscountType;
    const marginChange = describeChange(activeMetrics.margin, previousMetrics.margin, previousScope);
    return {
      label: "Discount and Margin",
      text: `Discounts total ${formatCurrency(activeMetrics.discountAmount)}, which is ${formatPercent(activeMetrics.discountRate)} of revenue, while gross margin sits at ${formatPercent(
        activeMetrics.margin
      )} and is ${marginChange}. ${
        topDiscountType
          ? `${topDiscountType.label} accounts for ${formatCurrency(topDiscountType.discountAmount)} or ${formatPercent(
              safeDivide(topDiscountType.discountAmount, activeMetrics.discountAmount) * 100
            )} of all discounts in the customer-type chart.`
          : "The customer-type discount chart does not show a concentrated discount group."
      }`
    };
  }

  function buildFulfillmentInsight(activeMetrics, helpers) {
    const lostRevenueEquivalent = safeDivide(helpers.lostTicketValue, activeMetrics.salesRevenue + helpers.lostTicketValue) * 100;
    const leakageBranch = helpers.topLeakageBranch;
    return {
      label: "Fulfillment Risk",
      text: `${formatPercent(activeMetrics.completionRate)} of visible orders completed, while ${formatPercent(
        helpers.statusLeakageRate
      )} ended as cancellations or refunds. Those failed orders represent ${formatCurrency(helpers.lostTicketValue)} of ticket value at risk, equal to ${formatPercent(
        lostRevenueEquivalent
      )} of realized-plus-lost demand in the current scope. ${
        leakageBranch ? `${leakageBranch.label} carries the largest share of that at-risk value at ${formatCurrency(leakageBranch.value)}.` : ""
      }`
    };
  }

  function buildSubjectAction(meta, scope, activeMetrics, previousMetrics, previousScope, helpers) {
    const scopeLabel = scope.type === "range" ? "date range" : scope.type;
    const activeValue = getMetricValue(activeMetrics, meta.metricKey);
    const previousValue = getMetricValue(previousMetrics, meta.metricKey);
    const comparison = buildComparison(activeValue, previousValue);
    const topRow = helpers.topRow;

    if (!activeMetrics.transactions) {
      return {
        label: "Immediate Action",
        text: `Widen the ${scopeLabel} selection or relax one filter so the dashboard can surface enough transactions to support a real operating decision.`
      };
    }

    if (comparison.delta < 0 && previousScope) {
      return {
        label: "Immediate Action",
        text: `${meta.title} is down ${Math.abs(comparison.deltaPct).toFixed(1)}% versus ${previousScope.label}. Start the next ${scopeLabel} cycle by protecting ${
          topRow?.label && topRow.label !== "No dominant segment" ? topRow.label : meta.focus
        }, because the active KPI has already slipped to ${formatMetricValue(meta.metricKey, activeValue)}.`
      };
    }

    return {
      label: "Immediate Action",
      text: `${meta.title} is currently ${formatMetricValue(meta.metricKey, activeValue)}. Use the next ${scopeLabel} cycle to extend ${
        topRow?.label && topRow.label !== "No dominant segment" ? topRow.label : meta.focus
      } while the current KPI base of ${formatCurrency(activeMetrics.salesRevenue)} revenue and ${formatCurrency(
        activeMetrics.grossProfit
      )} profit is still intact.`
    };
  }

  function buildKpiAction(activeMetrics, previousMetrics, previousScope, helpers) {
    const revenueComparison = buildComparison(activeMetrics.salesRevenue, previousMetrics.salesRevenue);
    const transactionsComparison = buildComparison(activeMetrics.transactions, previousMetrics.transactions);
    const aovComparison = buildComparison(activeMetrics.avgOrder, previousMetrics.avgOrder);
    const driver = inferRevenueDriver(activeMetrics, previousMetrics, previousScope);
    const productName = helpers.topProduct?.label || "the current hero product";

    if (previousScope && revenueComparison.delta < 0) {
      return {
        label: "Revenue Action",
        text: `Revenue is down ${Math.abs(revenueComparison.deltaPct).toFixed(1)}% versus ${previousScope.label}. Because the drop is reading more like ${driver}, use ${productName} and the leading category mix to recover either order count (${describeChange(
          activeMetrics.transactions,
          previousMetrics.transactions,
          previousScope
        )}) or basket size (${describeChange(activeMetrics.avgOrder, previousMetrics.avgOrder, previousScope)}), instead of broad discounting.`
      };
    }

    return {
      label: "Revenue Action",
      text: `${buildComparisonSentence(
        "Revenue",
        activeMetrics.salesRevenue,
        previousMetrics.salesRevenue,
        previousScope
      )} Keep the momentum by preserving transaction flow (${buildComparisonNote(
        "Transactions",
        activeMetrics.transactions,
        previousMetrics.transactions,
        previousScope
      )}) and basket size (${buildComparisonNote(
        "Average order value",
        activeMetrics.avgOrder,
        previousMetrics.avgOrder,
        previousScope
      )}), then anchor upsell scripts around ${productName}.`
    };
  }

  function buildTimingAction(helpers) {
    const peakMonth = helpers.peakMonth;
    const lowMonth = helpers.lowMonth;
    const peakWeekday = helpers.peakWeekday;
    const lowWeekday = helpers.lowWeekday;

    if (peakMonth && lowMonth && peakWeekday && lowWeekday) {
      return {
        label: "Timing Action",
        text: `Match inventory, staffing, and promos to the chart peaks: protect ${peakMonth.label} and ${peakWeekday.label}, then use targeted offers on ${lowMonth.label} and ${lowWeekday.label}, where the combined gap already totals ${formatCurrency(
          peakMonth.value - lowMonth.value + (peakWeekday.value - lowWeekday.value)
        )} across the visible charts.`
      };
    }

    if (peakWeekday && lowWeekday) {
      return {
        label: "Timing Action",
        text: `Shift labor and offer timing toward ${peakWeekday.label}, then use ${lowWeekday.label} as the recovery window. The daily chart gap of ${formatCurrency(
          peakWeekday.value - lowWeekday.value
        )} is large enough to justify a day-specific test.`
      };
    }

    return {
      label: "Timing Action",
      text: "Keep the current timing setup light until the filters expose a stronger month or weekday pattern worth optimizing."
    };
  }

  function buildBranchAction(activeMetrics, helpers) {
    const topBranch = helpers.topBranch;
    const secondBranch = helpers.secondBranch;
    if (!topBranch) {
      return {
        label: "Branch Action",
        text: "Use a broader branch selection before assigning location-specific actions."
      };
    }

    const topShare = safeDivide(topBranch.salesRevenue, activeMetrics.salesRevenue) * 100;
    if (topShare >= 50 && secondBranch) {
      return {
        label: "Branch Action",
        text: `${topBranch.label} is carrying ${formatPercent(topShare)} of revenue. Keep that branch fully stocked, but copy its winning assortment or execution into ${secondBranch.label}, which trails by ${formatCurrency(
          topBranch.salesRevenue - secondBranch.salesRevenue
        )}, so the network is less dependent on one location.`
      };
    }

    return {
      label: "Branch Action",
      text: `${topBranch.label} leads the branch chart at ${formatCurrency(topBranch.salesRevenue)}. Use it as the reference branch for merchandising and cashier prompts, while keeping the current branch mix balanced enough to protect the total profit pool of ${formatCurrency(
        activeMetrics.grossProfit
      )}.`
    };
  }

  function buildBasketAction(activeMetrics, helpers) {
    const topProduct = helpers.topProduct;
    const topCategory = helpers.topCategory;
    const profitCategory = helpers.highestMarginCategory || topCategory;
    if (!topProduct || !topCategory) {
      return {
        label: "Basket Action",
        text: "Wait for a clearer product and category leader before changing bundling strategy."
      };
    }

    return {
      label: "Basket Action",
      text: `Use ${topProduct.label} as the lead attachment product and build bundles around ${topCategory.label}. To lift AOV above ${formatCurrency(
        activeMetrics.avgOrder
      )} without hurting margin, steer add-ons into ${profitCategory?.label || topCategory.label}, which is currently the best margin-supporting category in the visible mix.`
    };
  }

  function buildChannelAction(activeMetrics, helpers) {
    const topChannel = helpers.topChannel;
    const topPayment = helpers.topPayment;
    const secondChannel = helpers.secondChannel;
    if (!topChannel && !topPayment) {
      return {
        label: "Checkout Action",
        text: "The current filter state is too thin to justify a channel or payment optimization."
      };
    }

    return {
      label: "Checkout Action",
      text: `Protect the leading path of ${topChannel?.label || "the current top channel"} and ${topPayment?.label || "the current top payment method"} first, because they already carry ${formatPercent(
        activeMetrics.onlineShare
      )} online share and ${
        topPayment ? `${formatPercent(safeDivide(topPayment.salesRevenue, activeMetrics.salesRevenue) * 100)} of checkout value` : "the majority of checkout value"
      }. ${secondChannel ? `Then test a channel-specific offer in ${secondChannel.label}, where AOV is ${formatCurrency(secondChannel.avgOrder)}.` : ""}`
    };
  }

  function buildDiscountAction(activeMetrics, helpers) {
    const topDiscountType = helpers.topDiscountType;
    const profitCategory = helpers.highestMarginCategory || helpers.topCategory;
    if (!topDiscountType) {
      return {
        label: "Discount Action",
        text: `Discount pressure is light at ${formatPercent(activeMetrics.discountRate)} of revenue, so keep promo discipline focused on maintaining margin at ${formatPercent(
          activeMetrics.margin
        )}.`
      };
    }

    return {
      label: "Discount Action",
      text: `${topDiscountType.label} absorbs ${formatPercent(
        safeDivide(topDiscountType.discountAmount, activeMetrics.discountAmount) * 100
      )} of discounts. Keep support for that group, but pair those orders with ${profitCategory?.label || "higher-margin items"} so the current ${formatPercent(
        activeMetrics.margin
      )} gross margin does not erode as discount volume scales.`
    };
  }

  function buildFulfillmentAction(helpers) {
    const leakageBranch = helpers.topLeakageBranch;
    if (helpers.statusLeakageRate <= 0) {
      return {
        label: "Fulfillment Action",
        text: "Fulfillment is clean in the current view, so keep the current operating process and monitor for new leakage if filters change."
      };
    }

    return {
      label: "Fulfillment Action",
      text: `Prioritize the cancelled and refunded orders first: ${formatCurrency(helpers.lostTicketValue)} of demand is at risk, and ${
        leakageBranch ? `${leakageBranch.label} is the first branch to audit at ${formatCurrency(leakageBranch.value)}.` : "the leakage is large enough to audit immediately."
      } Use status-root-cause tracking before adding new promotions, because lost orders are already diluting the visible revenue base.`
    };
  }

  function inferScenario(meta, activeMetrics, previousMetrics, helpers) {
    if (!activeMetrics.transactions) return "empty";
    if (["monthlyRevenueTrendChart", "salesByDayChart"].includes(helpers.subjectKey)) {
      return getTrendScenario(helpers.series);
    }
    if (["branchPerformancePie", "salesChannelBars", "paymentRevenueBars"].includes(helpers.subjectKey)) {
      if (helpers.topRow.share >= 72) return "anomaly";
      if (helpers.topRow.share <= 52) return "balanced";
      return "average";
    }
    if (helpers.subjectKey === "statusTransactionsBars") {
      if (activeMetrics.cancellationRate + activeMetrics.refundRate >= 14) return "anomaly";
      if (activeMetrics.completionRate >= 92) return "high";
      if (activeMetrics.completionRate <= 80) return "low";
      return "average";
    }
    const activeValue = getMetricValue(activeMetrics, meta.metricKey);
    const previousValue = getMetricValue(previousMetrics, meta.metricKey);
    const { deltaPct } = buildComparison(activeValue, previousValue);
    if (activeMetrics.cancellationRate + activeMetrics.refundRate >= 12 || activeMetrics.discountRate >= 18) {
      return "anomaly";
    }
    if (deltaPct >= 12) return "high";
    if (deltaPct <= -12) return "low";
    return "average";
  }

  function getPrimaryAggregation(subjectKey, activeTransactions) {
    switch (subjectKey) {
      case "branchPerformancePie":
        return aggregateBy(activeTransactions, "branch", "salesRevenue");
      case "paymentRevenueBars":
        return aggregateBy(activeTransactions, "paymentMethod", "salesRevenue");
      case "customerTypeDiscountBars":
        return aggregateBy(activeTransactions, "customerType", "discountAmount").filter(([label]) => label !== "Regular");
      case "salesChannelBars":
        return aggregateBy(activeTransactions, "salesChannel", "salesRevenue");
      case "topProductsRevenueBars":
        return aggregateBy(activeTransactions, "product", "salesRevenue");
      case "statusTransactionsBars":
        return aggregateBy(activeTransactions, "status", "count");
      case "revenueByCategoryBars":
        return aggregateBy(activeTransactions, "category", "salesRevenue");
      default:
        return aggregateBy(activeTransactions, "branch", "salesRevenue");
    }
  }

  function buildContextBadges(state, scope, meta) {
    const badges = [scope.label, meta?.group || "Dashboard"];
    if (state.city !== "All") badges.push(state.city);
    if (state.channel !== "All") badges.push(state.channel);
    return badges;
  }

  function generatePayload(options = {}) {
    const transactions = Array.isArray(options.transactions) ? options.transactions : [];
    const state = normalizeState(options.state, transactions);
    const subjectKey = options.subjectKey || state.insightsChart || getDefaultSubjectFromGroup(state.dashboardChartGroup);
    const resolvedMeta =
      getSubjectMeta(subjectKey) ||
      getSubjectMeta(getDefaultSubjectFromGroup(state.dashboardChartGroup)) || {
        title: options.subjectLabel || "Dashboard Insight",
        metricKey: "salesRevenue",
        group: state.dashboardChartGroup || "Dashboard",
        focus: "overall dashboard performance",
        lever: "rechecking the active mix"
      };

    const scope = getDateScopeInfo(state, transactions);
    const previousScope = getComparisonScopeInfo(scope, state, transactions);
    const scopeTransactions = filterTransactions(transactions, state, { includeTimeframe: false });
    const activeTransactions = filterTransactions(transactions, state, { includeTimeframe: true });
    const previousTransactions = previousScope
      ? scopeTransactions.filter((tx) => matchesScope(tx, previousScope))
      : [];

    const metrics = summarizeMetrics(activeTransactions);
    const previousMetrics = summarizeMetrics(previousTransactions);
    const primaryRows = getPrimaryAggregation(subjectKey, activeTransactions);
    const topRow = getTopRow(primaryRows);

    const branchStats = aggregateStatsBy(activeTransactions, "branch");
    const paymentStats = aggregateStatsBy(activeTransactions, "paymentMethod");
    const discountTypeStats = aggregateStatsBy(activeTransactions, "customerType").filter((row) => row.label !== "Regular");
    const channelStats = aggregateStatsBy(activeTransactions, "salesChannel");
    const productStats = aggregateStatsBy(activeTransactions, "product");
    const categoryStats = aggregateStatsBy(activeTransactions, "category");
    const monthSeries = buildMonthlyRevenueSeries(activeTransactions);
    const weekdaySeries = buildWeekdayRevenueSeries(activeTransactions);
    const visibleMonthSeries = getNonZeroSeries(monthSeries);
    const visibleWeekdaySeries = getNonZeroSeries(weekdaySeries);
    const nonCompletedTransactions = getNonCompletedTransactions(activeTransactions);
    const lostTicketValue = nonCompletedTransactions.reduce((sum, tx) => sum + estimateTicketValue(tx), 0);
    const leakageByBranch = aggregatePotentialValueBy(nonCompletedTransactions, "branch");

    const helpers = {
      scope,
      subjectKey,
      topRow,
      series: subjectKey === "salesByDayChart" ? visibleWeekdaySeries : visibleMonthSeries,
      metrics,
      primaryMetricKey: subjectKey === "statusTransactionsBars" ? "transactions" : resolvedMeta.metricKey,
      topBranch: getFirstStatRow(branchStats, "salesRevenue"),
      secondBranch: getSecondStatRow(branchStats, "salesRevenue"),
      topPayment: getFirstStatRow(paymentStats, "salesRevenue"),
      secondPayment: getSecondStatRow(paymentStats, "salesRevenue"),
      topDiscountType: getFirstStatRow(discountTypeStats, "discountAmount"),
      secondDiscountType: getSecondStatRow(discountTypeStats, "discountAmount"),
      topChannel: getFirstStatRow(channelStats, "salesRevenue"),
      secondChannel: getSecondStatRow(channelStats, "salesRevenue"),
      topProduct: getFirstStatRow(productStats, "salesRevenue"),
      secondProduct: getSecondStatRow(productStats, "salesRevenue"),
      topCategory: getFirstStatRow(categoryStats, "salesRevenue"),
      secondCategory: getSecondStatRow(categoryStats, "salesRevenue"),
      highestMarginCategory:
        [...categoryStats]
          .filter((row) => row.salesRevenue > 0)
          .sort((a, b) => b.margin - a.margin || b.grossProfit - a.grossProfit)[0] || null,
      peakMonth: getPeakPoint(monthSeries),
      lowMonth: getLowPoint(monthSeries),
      latestMonth: getLatestPoint(monthSeries),
      peakWeekday: getPeakPoint(weekdaySeries),
      lowWeekday: getLowPoint(weekdaySeries),
      lostTicketValue,
      topLeakageBranch: leakageByBranch[0] ? { label: leakageByBranch[0][0], value: leakageByBranch[0][1] } : null,
      statusLeakageRate: metrics.cancellationRate + metrics.refundRate
    };
    const scenario = inferScenario(resolvedMeta, metrics, previousMetrics, helpers);

    return {
      title: resolvedMeta.title,
      intro: `${resolvedMeta.title} is being evaluated inside the current ${scope.type} dashboard state.`,
      timeframeLabel: scope.label,
      timeframeView: scope.type,
      scopeType: scope.type,
      scenario,
      summary: `${resolvedMeta.title} for ${scope.label} with ${formatNumber(metrics.transactions)} qualifying transactions, ${formatCurrency(
        metrics.salesRevenue
      )} revenue, and ${formatCurrency(metrics.grossProfit)} gross profit.`,
      contextBadges: buildContextBadges(state, scope, resolvedMeta),
      insights: [
        buildActiveFocusInsight(resolvedMeta, metrics, previousMetrics, previousScope, helpers),
        buildKpiStructureInsight(metrics, previousMetrics, previousScope, helpers),
        buildTrendTimingInsight(metrics, helpers),
        buildBranchMixInsight(metrics, helpers),
        buildBasketMixInsight(metrics, helpers),
        buildChannelPaymentInsight(metrics, helpers),
        buildDiscountMarginInsight(metrics, previousMetrics, previousScope, helpers),
        buildFulfillmentInsight(metrics, helpers)
      ].filter(Boolean),
      recommendations: [
        buildSubjectAction(resolvedMeta, scope, metrics, previousMetrics, previousScope, helpers),
        buildKpiAction(metrics, previousMetrics, previousScope, helpers),
        buildTimingAction(helpers),
        buildBranchAction(metrics, helpers),
        buildBasketAction(metrics, helpers),
        buildChannelAction(metrics, helpers),
        buildDiscountAction(metrics, helpers),
        buildFulfillmentAction(helpers)
      ].filter(Boolean),
      metrics,
      previousMetrics,
      subjectKey
    };
  }

  window.DashboardInsightsEngine = {
    MONTHS,
    WEEKDAYS,
    formatCurrency,
    formatNumber,
    formatPercent,
    toDateKey,
    toMonthKey,
    fromMonthKey,
    formatDateLabel,
    formatMonthLabel,
    parseDateValue,
    getDateScopeInfo,
    getAvailableYears,
    getDataBounds,
    getInsightChartKeys,
    getChartGroupNames,
    getDefaultSubjectFromGroup,
    normalizeState,
    filterTransactions,
    summarizeMetrics,
    generatePayload
  };
})();
