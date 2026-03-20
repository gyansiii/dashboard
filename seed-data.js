const DEFAULT_DASHBOARD_DATA = (() => {
  const YEARS = [2023, 2024, 2025];
  const DISCOUNT_RULES = Object.freeze({
    Regular: 0,
    Student: 0.1,
    Senior: 0.2,
    PWD: 0.2
  });
  const MONTH_FACTORS = [0.82, 0.86, 0.91, 0.97, 1.07, 1.01, 0.95, 0.94, 1.02, 1.1, 1.2, 1.34];
  const WEEKDAY_FACTORS = [0.94, 0.98, 1.01, 0.9, 0.93, 1.24, 1.11];
  const YEAR_PROFILES = Object.freeze({
    2023: {
      demand: 1.55,
      onlineShare: 0.28,
      cancelRate: 0.055,
      refundRate: 0.03,
      premiumBoost: 0.93,
      beverageBoost: 0.9,
      gcashShare: 0.46,
      dailyFloor: 7,
      dailyCeiling: 16,
      trafficVariance: 4.2,
      quantityBoost: 1,
      bulkOrderChance: 0.08
    },
    2024: {
      demand: 1.85,
      onlineShare: 0.36,
      cancelRate: 0.042,
      refundRate: 0.026,
      premiumBoost: 1,
      beverageBoost: 1,
      gcashShare: 0.54,
      dailyFloor: 8,
      dailyCeiling: 18,
      trafficVariance: 4.8,
      quantityBoost: 2,
      bulkOrderChance: 0.11
    },
    2025: {
      demand: 2.15,
      onlineShare: 0.44,
      cancelRate: 0.03,
      refundRate: 0.02,
      premiumBoost: 1.11,
      beverageBoost: 1.08,
      gcashShare: 0.62,
      dailyFloor: 9,
      dailyCeiling: 20,
      trafficVariance: 5.4,
      quantityBoost: 2,
      bulkOrderChance: 0.14
    }
  });
  const BRANCHES = Object.freeze([
    {
      name: "Bacolor (Main)",
      weights: { 2023: 0.46, 2024: 0.43, 2025: 0.4 },
      employees: {
        2023: ["Mika Reyes", "Andrea Gomez"],
        2024: ["Mika Reyes", "Andrea Gomez", "Noel Bautista"],
        2025: ["Mika Reyes", "Andrea Gomez", "Noel Bautista", "Trisha Flores"]
      }
    },
    {
      name: "Angeles",
      weights: { 2023: 0.31, 2024: 0.33, 2025: 0.35 },
      employees: {
        2023: ["Janelle Santos", "Camille Torres"],
        2024: ["Janelle Santos", "Camille Torres", "Vince Castillo"],
        2025: ["Janelle Santos", "Camille Torres", "Vince Castillo", "Ella Mendoza"]
      }
    },
    {
      name: "Lubao",
      weights: { 2023: 0.23, 2024: 0.24, 2025: 0.25 },
      employees: {
        2023: ["Paolo Cruz", "Rafael Lim"],
        2024: ["Paolo Cruz", "Rafael Lim", "Ken Navarro"],
        2025: ["Paolo Cruz", "Rafael Lim", "Ken Navarro", "Bea Sarmiento"]
      }
    }
  ]);
  const PRODUCTS = Object.freeze([
    { name: "MAMONITOS (10 PCS)", category: "BREAD", unitPrice: 100, unitCost: 60, baseWeight: 7.8, maxQty: 4 },
    { name: "CHEESE BREAD (18 PCS)", category: "BREAD", unitPrice: 150, unitCost: 95, baseWeight: 8.4, maxQty: 4 },
    { name: "SPANISH BREAD (16 PCS)", category: "BREAD", unitPrice: 130, unitCost: 82, baseWeight: 7.2, maxQty: 4 },
    { name: "MARIE'S COFFEE", category: "COFFEE", unitPrice: 100, unitCost: 38, baseWeight: 5.8, maxQty: 3 },
    { name: "MATCHA LATTE", category: "COFFEE", unitPrice: 120, unitCost: 48, baseWeight: 5.2, maxQty: 3, premium: true },
    { name: "AMERICANO", category: "COFFEE", unitPrice: 70, unitCost: 28, baseWeight: 4.6, maxQty: 3 },
    { name: "MIX BERRY LATTE", category: "NON COFFEE", unitPrice: 110, unitCost: 44, baseWeight: 4.8, maxQty: 3, premium: true },
    { name: "MARIE'S CHOCOLATE", category: "NON COFFEE", unitPrice: 90, unitCost: 36, baseWeight: 4.2, maxQty: 3 },
    { name: "MILKY DONUTS (15 PCS)", category: "PASTRY", unitPrice: 140, unitCost: 85, baseWeight: 4.9, maxQty: 4 },
    { name: "BROWNIES (15 PCS)", category: "PASTRY", unitPrice: 200, unitCost: 120, baseWeight: 3.6, maxQty: 3, premium: true },
    { name: "CHOCOLATE MOCHA CAKE (SLICE)", category: "CAKES", unitPrice: 130, unitCost: 75, baseWeight: 3.3, maxQty: 4, premium: true, celebration: true },
    { name: "RED VELVET CAKE (SLICE)", category: "CAKES", unitPrice: 140, unitCost: 80, baseWeight: 3.5, maxQty: 4, premium: true, celebration: true },
    { name: "RED VELVET CAKE (WHOLE)", category: "CAKES", unitPrice: 1100, unitCost: 690, baseWeight: 1.4, maxQty: 2, premium: true, celebration: true, wholeCake: true },
    { name: "MOIST BISCOFF CAKE (SLICE)", category: "CAKES", unitPrice: 150, unitCost: 85, baseWeight: 3.2, maxQty: 4, premium: true, celebration: true },
    { name: "MOIST BISCOFF CAKE (WHOLE)", category: "CAKES", unitPrice: 1150, unitCost: 720, baseWeight: 1.25, maxQty: 2, premium: true, celebration: true, wholeCake: true }
  ]);
  const FIRST_NAMES = Object.freeze([
    "Aira",
    "Alyssa",
    "Andrea",
    "Ashley",
    "Bea",
    "Bianca",
    "Camille",
    "Denise",
    "Ella",
    "Janelle",
    "Jessa",
    "John",
    "Joshua",
    "Juan",
    "Katrina",
    "Ken",
    "Kristine",
    "Kyla",
    "Lorenzo",
    "Mark",
    "Mika",
    "Miguel",
    "Nikki",
    "Noel",
    "Paolo",
    "Rafael",
    "Shane",
    "Trisha",
    "Vince"
  ]);
  const LAST_NAMES = Object.freeze([
    "Alonzo",
    "Aquino",
    "Bautista",
    "Calma",
    "Castillo",
    "Chavez",
    "Cruz",
    "De Leon",
    "Dela Cruz",
    "Domingo",
    "Fernandez",
    "Flores",
    "Garcia",
    "Gomez",
    "Lim",
    "Mendoza",
    "Navarro",
    "Ocampo",
    "Pineda",
    "Ramos",
    "Reyes",
    "Santos",
    "Sarmiento",
    "Soriano",
    "Sy",
    "Tan",
    "Torres",
    "Valdez",
    "Velasco",
    "Villanueva"
  ]);

  function hashString(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function createRng(seed) {
    let value = seed >>> 0;
    return function next() {
      value += 0x6d2b79f5;
      let result = value;
      result = Math.imul(result ^ (result >>> 15), result | 1);
      result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
      return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function toIsoDateTime(dateKey, minutesAfterMidnight) {
    const hours = Math.floor(minutesAfterMidnight / 60);
    const minutes = minutesAfterMidnight % 60;
    return `${dateKey}T${pad(hours)}:${pad(minutes)}:00`;
  }

  function pickWeighted(rng, items, getWeight) {
    const withWeights = items.map((item) => ({
      item,
      weight: Math.max(0, Number(getWeight(item)) || 0)
    }));
    const total = withWeights.reduce((sum, entry) => sum + entry.weight, 0);
    if (total <= 0) {
      return withWeights[0]?.item ?? null;
    }

    let threshold = rng() * total;
    for (const entry of withWeights) {
      threshold -= entry.weight;
      if (threshold <= 0) return entry.item;
    }

    return withWeights[withWeights.length - 1]?.item ?? null;
  }

  function getCustomerName(rng) {
    return `${FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)]}`;
  }

  function getBaseDailyTransactions(date, profile, rng) {
    const monthFactor = MONTH_FACTORS[date.getMonth()] || 1;
    const weekdayFactor = WEEKDAY_FACTORS[date.getDay()] || 1;
    const celebrationBoost = [1, 4, 10, 11].includes(date.getMonth()) ? 0.28 : 0;
    const weekendBoost = date.getDay() === 6 ? 0.34 : date.getDay() === 0 ? 0.16 : 0;
    const baseline = 5.6 * profile.demand * monthFactor * weekdayFactor;
    return clamp(
      Math.round(baseline + celebrationBoost + weekendBoost + rng() * (profile.trafficVariance || 3)),
      profile.dailyFloor || 4,
      profile.dailyCeiling || 10
    );
  }

  function pickSalesChannel(rng, profile, date) {
    let onlineWeight = profile.onlineShare;
    if ([10, 11].includes(date.getMonth())) onlineWeight += 0.05;
    if (date.getDay() === 0) onlineWeight += 0.02;
    if (date.getDay() === 6) onlineWeight -= 0.01;
    onlineWeight = clamp(onlineWeight, 0.18, 0.64);

    return pickWeighted(
      rng,
      ["Physical Store", "Online Store"],
      (channel) => (channel === "Online Store" ? onlineWeight : 1 - onlineWeight)
    );
  }

  function pickBranch(rng, year, channel) {
    return pickWeighted(rng, BRANCHES, (branch) => {
      let weight = branch.weights[year] || 0.33;
      if (channel === "Online Store" && branch.name === "Bacolor (Main)") weight *= 1.08;
      if (channel === "Physical Store" && branch.name === "Angeles") weight *= 1.04;
      return weight;
    });
  }

  function getProductWeight(product, date, year, branch, channel) {
    const profile = YEAR_PROFILES[year];
    const month = date.getMonth();
    let weight = product.baseWeight;

    if (product.category === "CAKES" && [1, 4, 10, 11].includes(month)) weight *= 1.6;
    if (product.category === "COFFEE" && [6, 7, 8].includes(month)) weight *= 1.34;
    if (product.category === "NON COFFEE" && [3, 4].includes(month)) weight *= 1.38;
    if (product.category === "BREAD" && [9, 10, 11].includes(month)) weight *= 1.18;
    if (product.category === "PASTRY" && [5, 6].includes(month)) weight *= 1.08;
    if (product.premium) weight *= profile.premiumBoost;
    if (["COFFEE", "NON COFFEE"].includes(product.category)) weight *= profile.beverageBoost;

    if (channel === "Online Store" && product.category === "CAKES") weight *= 1.35;
    if (channel === "Online Store" && product.category === "BREAD") weight *= 0.94;
    if (channel === "Physical Store" && product.category === "COFFEE") weight *= 1.08;

    if (branch.name === "Angeles" && product.premium) weight *= 1.16;
    if (branch.name === "Lubao" && ["BREAD", "PASTRY"].includes(product.category)) weight *= 1.12;
    if (branch.name === "Bacolor (Main)" && product.wholeCake) weight *= 1.1;

    if (date.getDay() === 6 && (product.category === "CAKES" || product.category === "PASTRY")) weight *= 1.12;
    if (date.getDay() === 1 && product.category === "COFFEE") weight *= 1.05;

    return weight;
  }

  function pickProduct(rng, date, year, branch, channel) {
    return pickWeighted(rng, PRODUCTS, (product) => getProductWeight(product, date, year, branch, channel));
  }

  function pickQuantity(rng, product, date, profile, channel) {
    if (product.wholeCake) {
      const holidayBoost = [10, 11].includes(date.getMonth()) ? 0.24 : 0.08;
      const threeCakeChance = (profile?.bulkOrderChance || 0) * 0.6 + holidayBoost * 0.5;
      if (rng() < threeCakeChance) return 3;
      return rng() < 0.34 + holidayBoost ? 2 : 1;
    }

    let minQty = 1;
    let maxQty = product.maxQty || 4;
    const quantityBoost = profile?.quantityBoost || 0;

    if (product.category === "BREAD") {
      minQty = 2;
      maxQty += quantityBoost + 2;
    } else if (product.category === "PASTRY") {
      minQty = 2;
      maxQty += quantityBoost + 1;
    } else if (product.category === "CAKES") {
      minQty = 1;
      maxQty += quantityBoost + 1;
    } else {
      minQty = 1;
      maxQty += quantityBoost;
    }

    if (channel === "Online Store" && ["BREAD", "CAKES"].includes(product.category)) {
      maxQty += 1;
    }

    if ([10, 11].includes(date.getMonth()) && ["BREAD", "CAKES", "PASTRY"].includes(product.category)) {
      maxQty += 1;
    }

    let quantity = minQty + Math.floor(rng() * Math.max(1, maxQty - minQty + 1));
    if (rng() < (profile?.bulkOrderChance || 0)) {
      quantity += 1 + Math.floor(rng() * 2);
    }
    return clamp(quantity, minQty, maxQty + 2);
  }

  function pickCustomerType(rng, channel) {
    return pickWeighted(
      rng,
      ["Regular", "Student", "Senior", "PWD"],
      (customerType) => {
        if (channel === "Online Store") {
          return { Regular: 0.71, Student: 0.16, Senior: 0.07, PWD: 0.06 }[customerType];
        }
        return { Regular: 0.63, Student: 0.16, Senior: 0.11, PWD: 0.1 }[customerType];
      }
    );
  }

  function pickPaymentMethod(rng, year, channel) {
    const gcashWeight = YEAR_PROFILES[year].gcashShare;
    if (channel === "Online Store") {
      return pickWeighted(
        rng,
        ["GCash", "Transfer", "Cash"],
        (method) => {
          if (method === "GCash") return gcashWeight;
          if (method === "Transfer") return 0.3;
          return 0.02;
        }
      );
    }

    return pickWeighted(
      rng,
      ["Cash", "GCash", "Transfer"],
      (method) => {
        if (method === "Cash") return 0.62 - gcashWeight * 0.35;
        if (method === "GCash") return gcashWeight;
        return 0.18;
      }
    );
  }

  function pickStatus(rng, profile, channel, product) {
    const adjustedCancel = channel === "Online Store" ? profile.cancelRate + 0.01 : profile.cancelRate;
    const adjustedRefund = channel === "Online Store" ? profile.refundRate + 0.004 : profile.refundRate;
    const completedRate = clamp(
      1 - adjustedCancel - adjustedRefund + (product.wholeCake ? 0.01 : 0),
      0.86,
      0.97
    );
    const roll = rng();
    if (roll <= completedRate) return "Completed";
    if (roll <= completedRate + adjustedCancel) return "Cancelled";
    return "Refunded";
  }

  function calculateFinancials(quantity, unitPrice, unitCost, customerType, status) {
    const subtotal = quantity * unitPrice;
    const discountRate = DISCOUNT_RULES[customerType] || 0;
    const completed = status === "Completed";
    const discountAmount = completed ? subtotal * discountRate : 0;
    const salesRevenue = completed ? subtotal - discountAmount : 0;
    const cost = completed ? quantity * unitCost : 0;
    const grossProfit = salesRevenue - cost;
    const profitMargin = salesRevenue > 0 ? grossProfit / salesRevenue : 0;
    return {
      discountRate,
      discountAmount,
      salesRevenue,
      cost,
      grossProfit,
      profitMargin
    };
  }

  function pickCreatedAt(rng) {
    const windows = [420, 510, 600, 720, 840, 930, 1020];
    const base = windows[Math.floor(rng() * windows.length)] || 540;
    return base + Math.floor(rng() * 36);
  }

  const transactions = [];
  let transactionSequence = 1;

  YEARS.forEach((year) => {
    const profile = YEAR_PROFILES[year];
    const cursor = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31);

    while (cursor <= yearEnd) {
      const dateKey = toDateKey(cursor);
      const dayRng = createRng(hashString(dateKey));
      const dailyTransactions = getBaseDailyTransactions(cursor, profile, dayRng);

      for (let orderIndex = 0; orderIndex < dailyTransactions; orderIndex += 1) {
        const rng = createRng(hashString(`${dateKey}-${orderIndex + 1}`));
        const salesChannel = pickSalesChannel(rng, profile, cursor);
        const branch = pickBranch(rng, year, salesChannel);
        const product = pickProduct(rng, cursor, year, branch, salesChannel);
        const quantity = pickQuantity(rng, product, cursor, profile, salesChannel);
        const customerType = pickCustomerType(rng, salesChannel);
        const status = pickStatus(rng, profile, salesChannel, product);
        const paymentMethod = pickPaymentMethod(rng, year, salesChannel);
        const employeePool = branch.employees[year] || branch.employees[2025];
        const employee = employeePool[Math.floor(rng() * employeePool.length)] || employeePool[0];
        const customerName = getCustomerName(rng);
        const financials = calculateFinancials(quantity, product.unitPrice, product.unitCost, customerType, status);
        const createdAtMinutes = pickCreatedAt(rng);
        const updatedAtMinutes = createdAtMinutes + 8 + Math.floor(rng() * 95);

        transactions.push({
          date: dateKey,
          createdAt: toIsoDateTime(dateKey, createdAtMinutes),
          updatedAt: toIsoDateTime(dateKey, Math.min(updatedAtMinutes, 23 * 60 + 50)),
          transactionId: `MB${String(transactionSequence).padStart(6, "0")}`,
          product: product.name,
          category: product.category,
          quantity,
          unitPrice: product.unitPrice,
          unitCost: product.unitCost,
          salesRevenue: financials.salesRevenue,
          cost: financials.cost,
          grossProfit: financials.grossProfit,
          profitMargin: financials.profitMargin,
          branch: branch.name,
          employee,
          customerName,
          customerType,
          paymentMethod,
          status,
          discountRate: financials.discountRate,
          discountAmount: financials.discountAmount,
          salesChannel
        });

        transactionSequence += 1;
      }

      cursor.setDate(cursor.getDate() + 1);
    }
  });

  return Object.freeze({
    transactions: Object.freeze(transactions)
  });
})();
