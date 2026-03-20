const DASHBOARD_INSIGHTS_RECOMMENDATIONS = (() => {
  const SUBJECTS = {
    kpiTransactions: {
      title: "Total Transactions",
      type: "kpi",
      group: "Sales Performance",
      metricKey: "transactions",
      focus: "transaction flow and conversion consistency",
      lever: "tightening branch-level conversion prompts during peak windows",
      risk: "traffic softness or missed conversion moments",
      driver: "repeat bakery traffic and checkout execution"
    },
    kpiQuantity: {
      title: "Total Quantity Sold",
      type: "kpi",
      group: "Sales Performance",
      metricKey: "quantity",
      focus: "unit movement across staple bakery lines",
      lever: "protecting stock depth on fast-moving bread and pastry items",
      risk: "stock gaps on hero items",
      driver: "staple-item availability and bundle attach rates"
    },
    kpiRevenue: {
      title: "Total Sales Revenue",
      type: "kpi",
      group: "Sales Performance",
      metricKey: "salesRevenue",
      focus: "top-line sales output",
      lever: "expanding basket value through premium mixes and add-ons",
      risk: "thin basket size or weak premium mix",
      driver: "premium products, bundle attachment, and branch execution"
    },
    kpiDiscounts: {
      title: "Total Discounts",
      type: "kpi",
      group: "Customer Insights",
      metricKey: "discountAmount",
      focus: "discount discipline and support-program usage",
      lever: "pairing discounts with stronger-margin add-ons",
      risk: "discount leakage into weaker-profit baskets",
      driver: "eligible customer groups and promo-heavy transactions"
    },
    kpiProfit: {
      title: "Total Gross Profit",
      type: "kpi",
      group: "Sales Performance",
      metricKey: "grossProfit",
      focus: "profit quality within the active sales mix",
      lever: "steering demand toward higher-margin categories",
      risk: "margin dilution from low-quality volume",
      driver: "category mix, basket quality, and discount control"
    },
    kpiAvgOrder: {
      title: "Average Order Value",
      type: "kpi",
      group: "Customer Insights",
      metricKey: "avgOrder",
      focus: "basket-building quality",
      lever: "bundles and cashier-led add-on prompts",
      risk: "single-item baskets flattening value growth",
      driver: "bundles, family packs, drinks, and premium pairings"
    },
    kpiMargin: {
      title: "Gross Profit Margin %",
      type: "kpi",
      group: "Sales Performance",
      metricKey: "margin",
      focus: "earnings efficiency on each peso of revenue",
      lever: "shifting the mix toward stronger-margin products",
      risk: "discount drag or overreliance on thinner categories",
      driver: "category mix, pricing discipline, and promo control"
    },
    monthlyRevenueTrendChart: {
      title: "Monthly Revenue Trend",
      type: "chart",
      group: "Sales Performance",
      metricKey: "salesRevenue",
      focus: "revenue momentum across sequential periods",
      lever: "timing stock, staffing, and offers against the current trend",
      risk: "letting soft periods continue without intervention",
      driver: "campaign timing, branch execution, and basket mix"
    },
    branchPerformancePie: {
      title: "Branch Performance",
      type: "chart",
      group: "Sales Performance",
      metricKey: "salesRevenue",
      focus: "branch-share balance across the network",
      lever: "copying the strongest branch playbook into weaker locations",
      risk: "overdependence on one branch",
      driver: "branch leadership, local demand, and execution consistency"
    },
    salesByDayChart: {
      title: "Sales by Day",
      type: "chart",
      group: "Sales Performance",
      metricKey: "salesRevenue",
      focus: "day-level pacing and demand rhythm",
      lever: "matching staffing and promos to the strongest days",
      risk: "allowing weak days to drag the whole period",
      driver: "day-part demand, repeat habits, and promo timing"
    },
    paymentRevenueBars: {
      title: "Payment Methods",
      type: "chart",
      group: "Customer Insights",
      metricKey: "salesRevenue",
      focus: "checkout preference and payment convenience",
      lever: "supporting the most-used checkout paths while protecting fallback options",
      risk: "overreliance on one payment method",
      driver: "customer convenience and channel behavior"
    },
    customerTypeDiscountBars: {
      title: "Customer Type Discounts",
      type: "chart",
      group: "Customer Insights",
      metricKey: "discountAmount",
      focus: "discount concentration by customer type",
      lever: "guiding discounted orders toward healthier basket combinations",
      risk: "support programs landing too heavily on thin-margin baskets",
      driver: "discount eligibility, basket mix, and promo targeting"
    },
    salesChannelBars: {
      title: "Sales Channel Mix",
      type: "chart",
      group: "Customer Insights",
      metricKey: "salesRevenue",
      focus: "channel balance between online and in-store demand",
      lever: "using channel-specific offers without starving the weaker path",
      risk: "channel concentration reducing resilience",
      driver: "convenience, fulfillment flow, and branch/channel execution"
    },
    topProductsRevenueBars: {
      title: "Top Selling Products",
      type: "chart",
      group: "Product Performance",
      metricKey: "salesRevenue",
      focus: "product leadership inside the active sales mix",
      lever: "keeping winning products visible, in stock, and easy to pair",
      risk: "letting hero-item availability or visibility slip",
      driver: "hero SKUs, display quality, and pairing strategy"
    },
    statusTransactionsBars: {
      title: "Order Status",
      type: "chart",
      group: "Product Performance",
      metricKey: "transactions",
      focus: "order completion quality and leakage control",
      lever: "resolving cancellation and refund causes quickly",
      risk: "hidden revenue leakage from failed orders",
      driver: "fulfillment reliability and issue resolution speed"
    },
    revenueByCategoryBars: {
      title: "Revenue by Category",
      type: "chart",
      group: "Product Performance",
      metricKey: "salesRevenue",
      focus: "category mix strength and concentration",
      lever: "supporting profitable categories without losing staple demand",
      risk: "category imbalance or overdependence on one family",
      driver: "menu visibility, assortment mix, and category pairing"
    }
  };

  const CHART_GROUPS = Object.freeze({
    "Sales Performance": ["monthlyRevenueTrendChart", "branchPerformancePie", "salesByDayChart"],
    "Customer Insights": ["paymentRevenueBars", "customerTypeDiscountBars", "salesChannelBars"],
    "Product Performance": ["topProductsRevenueBars", "statusTransactionsBars", "revenueByCategoryBars"]
  });

  const SCENARIO_ORDER = ["high", "low", "average", "anomaly", "rising", "falling", "volatile", "balanced", "empty"];
  const TIMEFRAME_TITLES = {
    daily: "daily",
    weekly: "weekly",
    monthly: "monthly"
  };

  function createTimedItems(subject, scenario, timeframe) {
    const cadence = TIMEFRAME_TITLES[timeframe];
    const title = subject.title;
    const insightLabel = `${cadence.charAt(0).toUpperCase()}${cadence.slice(1)} Signal`;
    const recommendationLabel = `${cadence.charAt(0).toUpperCase()}${cadence.slice(1)} Action`;
    const patterns = {
      high: {
        insight: `${title} is outperforming the filtered ${cadence} baseline, which points to healthier ${subject.focus}. ${subject.driver} is likely carrying more of the result than usual.`,
        recommendation: `Protect the strong ${cadence} result by ${subject.lever}. Keep the current momentum visible before the next cycle cools.`
      },
      low: {
        insight: `${title} is landing below the nearby ${cadence} comparison window, which usually signals ${subject.risk}. The current mix is not stretching far enough yet.`,
        recommendation: `Use the next ${cadence} cycle to recover through ${subject.lever}. Avoid broad discounting until the softer driver is clearer.`
      },
      average: {
        insight: `${title} is sitting close to the expected ${cadence} baseline, so the result looks stable rather than breakout. ${subject.focus} is holding, but it still needs a sharper growth lever.`,
        recommendation: `Treat this ${cadence} period as a controlled test window. Use ${subject.lever} on a focused segment and watch whether the baseline starts moving.`
      },
      anomaly: {
        insight: `${title} is showing an uneven ${cadence} pattern that does not read like normal trading flow. This usually means operational leakage or an unusual mix is distorting the picture.`,
        recommendation: `Audit the drivers behind the unusual ${cadence} result before scaling any response. Prioritize issue cleanup, then recheck ${subject.focus}.`
      },
      rising: {
        insight: `${title} is building across consecutive ${cadence} checkpoints, which suggests momentum is compounding instead of resetting each cycle. ${subject.driver} is getting more traction.`,
        recommendation: `Lean into the rising ${cadence} pattern by ${subject.lever}. Stock, staffing, and campaign timing should be prepared ahead of the next upswing.`
      },
      falling: {
        insight: `${title} has been softening across recent ${cadence} checkpoints, so the current pattern looks more like decline than normal variation. ${subject.risk} is becoming harder to ignore.`,
        recommendation: `Intervene before the falling ${cadence} pattern sets a lower baseline. Use ${subject.lever} and isolate the branch, mix, or status issue behind the slide.`
      },
      volatile: {
        insight: `${title} is moving sharply between adjacent ${cadence} checkpoints, making the pattern harder to plan around. The business is seeing bursts of strength without enough carryover.`,
        recommendation: `Use the next ${cadence} cycle to stabilize execution. Center the response on ${subject.lever} and reduce avoidable swings from stock, staffing, or promo timing.`
      },
      balanced: {
        insight: `${title} looks more evenly distributed in this ${cadence} view, which is a healthier sign than one-point concentration. The mix is supporting steadier ${subject.focus}.`,
        recommendation: `Keep the balanced ${cadence} mix intact while layering small wins through ${subject.lever}. This is a good setup for controlled growth rather than emergency correction.`
      },
      empty: {
        insight: `${title} has no qualifying data in the current ${cadence} selection. That usually means the active filters are too narrow or the chosen period had no completed activity.`,
        recommendation: `Widen the ${cadence} filter or move to a neighboring period so the dashboard can surface a more reliable signal.`
      }
    };

    const copy = patterns[scenario] || patterns.average;
    return {
      insights: [{ label: insightLabel, text: copy.insight }],
      recommendations: [{ label: recommendationLabel, text: copy.recommendation }]
    };
  }

  function buildSubjectSeeds() {
    const subjectSeeds = {};
    Object.entries(SUBJECTS).forEach(([key, subject]) => {
      subjectSeeds[key] = {
        title: subject.title,
        scenarios: {}
      };

      SCENARIO_ORDER.forEach((scenario) => {
        subjectSeeds[key].scenarios[scenario] = {
          daily: createTimedItems(subject, scenario, "daily"),
          weekly: createTimedItems(subject, scenario, "weekly"),
          monthly: createTimedItems(subject, scenario, "monthly")
        };
      });
    });
    return subjectSeeds;
  }

  const BRANCH_PROFILES = {
    "Bacolor (Main)": {
      role: "the flagship branch",
      strength: "premium mix, core traffic, and the broadest assortment",
      caution: "overconcentration risk if too much of the network depends on it"
    },
    Angeles: {
      role: "the strongest secondary growth branch",
      strength: "celebration orders, cakes, and higher-value baskets",
      caution: "performance can swing more sharply when premium demand softens"
    },
    Lubao: {
      role: "the value-and-convenience branch",
      strength: "repeat bakery demand and steady online order flow",
      caution: "order-status leakage can distort otherwise healthy demand"
    },
    "San Fernando": {
      role: "the expansion branch",
      strength: "room to grow share through tighter execution and visibility",
      caution: "smaller base sizes make weak periods more noticeable"
    },
    Guagua: {
      role: "the developing local-demand branch",
      strength: "community-led repeat traffic and staple-item pull",
      caution: "narrow product concentration can limit upside if mix variety stays thin"
    }
  };

  function buildBranchSeeds() {
    const branchSeeds = {};
    Object.entries(BRANCH_PROFILES).forEach(([branchName, profile]) => {
      branchSeeds[branchName] = {};
      ["high", "low", "average", "anomaly", "balanced", "empty"].forEach((scenario) => {
        branchSeeds[branchName][scenario] = {
          daily: {
            insights: [
              {
                label: "Branch Context",
                text:
                  scenario === "empty"
                    ? `${branchName} has no qualifying activity in the selected day, so the branch story is incomplete until the filters are widened.`
                    : `${branchName} is ${profile.role}, and this daily view should be read with its usual strength in ${profile.strength}.`
              }
            ],
            recommendations: [
              {
                label: "Branch Move",
                text:
                  scenario === "low" || scenario === "anomaly"
                    ? `Check whether ${profile.caution} is affecting ${branchName} today, then copy the strongest in-branch product or channel pattern back into the next shift.`
                    : `Use ${branchName}'s daily signal to reinforce ${profile.strength} while watching ${profile.caution}.`
              }
            ]
          },
          weekly: {
            insights: [
              {
                label: "Branch Context",
                text:
                  scenario === "empty"
                    ? `${branchName} has no qualifying activity in the selected week, so it should not be benchmarked until the period or filters are widened.`
                    : `Across the week, ${branchName} behaves like ${profile.role}, with its strongest upside coming from ${profile.strength}.`
              }
            ],
            recommendations: [
              {
                label: "Branch Move",
                text:
                  scenario === "low" || scenario === "anomaly"
                    ? `Use the weekly review to find where ${profile.caution} is suppressing ${branchName}, then adjust labor, stock, or offer timing around its best demand windows.`
                    : `Carry the weekly gains in ${branchName} by repeating the branch habits that support ${profile.strength}.`
              }
            ]
          },
          monthly: {
            insights: [
              {
                label: "Branch Context",
                text:
                  scenario === "empty"
                    ? `${branchName} has no qualifying activity in the selected month, so the branch needs a broader period before strategic conclusions are drawn.`
                    : `At the monthly level, ${branchName} should be read as ${profile.role}; its longer-run results are usually shaped by ${profile.strength}.`
              }
            ],
            recommendations: [
              {
                label: "Branch Move",
                text:
                  scenario === "low" || scenario === "anomaly"
                    ? `Use the monthly branch review to address ${profile.caution} before it compounds into the next planning cycle.`
                    : `Use the monthly branch signal to scale what supports ${profile.strength}, while making sure ${profile.caution} does not become a dependency.`
              }
            ]
          }
        };
      });
    });
    return branchSeeds;
  }

  function createBasicTimedEntry(title, focus, action) {
    return {
      title,
      intro: `Seeded insights and recommendations for ${title}.`,
      insights: {
        daily: [{ label: "Insight", text: `${focus} The current daily filter changes how the result should be read.` }],
        weekly: [{ label: "Insight", text: `${focus} The current weekly filter changes how the result should be read.` }],
        monthly: [{ label: "Insight", text: `${focus} The current monthly filter changes how the result should be read.` }]
      },
      recommendations: {
        daily: [{ label: "Recommendation", text: `${action} Use the current daily filter to validate the next move.` }],
        weekly: [{ label: "Recommendation", text: `${action} Use the current weekly filter to validate the next move.` }],
        monthly: [{ label: "Recommendation", text: `${action} Use the current monthly filter to validate the next move.` }]
      }
    };
  }

  const FILTER_ENTRIES = {};
  [
    ["filterYearAll", "All Years", "This view combines every available year in the dashboard scope.", "Use the full timeline when you need a broad baseline."],
    ["filterYear2023", "Year 2023", "This view isolates the 2023 baseline year, where demand is steadier but less mature.", "Use 2023 when you want the opening benchmark for the three-year trend."],
    ["filterYear2024", "Year 2024", "This view isolates the 2024 expansion year, where demand broadens and digital adoption deepens.", "Use 2024 when you want the midpoint comparison in the three-year story."],
    ["filterYear2025", "Year 2025", "This view isolates the 2025 operating year, where the current mix is strongest and most complete.", "Use 2025 when you want the latest full-year read and the default operating view."],
    ["filterMonthAll", "All Months", "This view keeps the month filter open and lets the period selector define the active time slice.", "Use this when the selected day, week, or month should drive the readout."],
    ["filterMonthJan", "January", "January often shows start-of-year buying patterns and reset behavior.", "Use January to compare how the year opened."],
    ["filterMonthFeb", "February", "February often compresses demand into fewer selling days.", "Use February to review short-month pacing."],
    ["filterMonthMar", "March", "March often shows more normalized trading behavior after early-year resets.", "Use March to review steadier demand."],
    ["filterMonthApr", "April", "April can shift because of school and holiday traffic changes.", "Use April to inspect event-driven demand movement."],
    ["filterMonthMay", "May", "May often supports celebration purchases and premium baskets.", "Use May to monitor cake and bundle demand."],
    ["filterMonthJun", "June", "June usually reflects routine buying more clearly than celebration spikes.", "Use June to compare staple performance."],
    ["filterMonthJul", "July", "July can show whether the midyear base is holding.", "Use July to compare branch consistency."],
    ["filterMonthAug", "August", "August may need stronger execution support if demand softens.", "Use August to test which offers recover slower weeks."],
    ["filterMonthSep", "September", "September often depends on repeat bakery traffic more than event orders.", "Use September to review repeat demand."],
    ["filterMonthOct", "October", "October can reveal whether themed or seasonal items are helping.", "Use October to compare category responsiveness."],
    ["filterMonthNov", "November", "November often builds toward year-end buying.", "Use November to prepare for higher seasonal demand."],
    ["filterMonthDec", "December", "December often brings the strongest celebration and gifting demand.", "Use December to examine peak execution quality."],
    ["filterCityAll", "All Branches", "This view combines the branch network into one operating picture.", "Use all branches to understand total network balance."],
    ["filterCityBacolorMain", "Bacolor (Main)", "This filter isolates the flagship branch.", "Use Bacolor (Main) to inspect flagship execution and dependency risk."],
    ["filterCityAngeles", "Angeles", "This filter isolates Angeles branch demand.", "Use Angeles to inspect premium and celebration order behavior."],
    ["filterCityLubao", "Lubao", "This filter isolates Lubao branch demand.", "Use Lubao to inspect value-driven and online-supported demand."],
    ["filterCitySanFernando", "San Fernando", "This filter isolates San Fernando branch demand.", "Use San Fernando to inspect emerging branch patterns."],
    ["filterCityGuagua", "Guagua", "This filter isolates Guagua branch demand.", "Use Guagua to inspect community-led repeat buying patterns."],
    ["filterChannelAll", "All Channels", "This view combines online and physical store demand.", "Use all channels when you need the full conversion picture."],
    ["filterChannelOnline", "Online", "This filter isolates online order behavior.", "Use the online view to inspect convenience-led demand and fulfillment quality."],
    ["filterChannelPhysicalStore", "Physical Store", "This filter isolates in-store demand.", "Use the in-store view to inspect walk-in conversion and checkout behavior."],
    ["filterDateRangeAll", "All Dates", "This view keeps the full selected year in scope without a custom date cut.", "Use all dates when you want the clearest full-period baseline."],
    ["filterDateRangeCustom", "Custom Date Range", "This view narrows the readout to a specific slice inside the active year.", "Use a custom date range when you need a tighter before-and-after comparison."],
    ["filterTimeViewDaily", "Daily View", "This view narrows the dashboard to a selected day.", "Use daily view for same-day execution checks."],
    ["filterTimeViewWeekly", "Weekly View", "This view narrows the dashboard to a selected ISO week.", "Use weekly view for pacing and consistency checks."],
    ["filterTimeViewMonthly", "Monthly View", "This view narrows the dashboard to a selected month.", "Use monthly view for broader planning decisions."],
    ["filterSelectedDay", "Selected Day", "This filter focuses insights on a single operating day.", "Move day by day when you need sharper signal changes."],
    ["filterSelectedWeek", "Selected Week", "This filter focuses insights on one operating week.", "Move week by week when you need pacing comparisons."],
    ["filterSelectedMonth", "Selected Month", "This filter focuses insights on one operating month.", "Move month by month when you need planning-level comparisons."]
  ].forEach(([key, title, focus, action]) => {
    FILTER_ENTRIES[key] = createBasicTimedEntry(title, focus, action);
  });

  return {
    subjects: Object.freeze(SUBJECTS),
    chartGroups: CHART_GROUPS,
    subjectSeeds: Object.freeze(buildSubjectSeeds()),
    branchSeeds: Object.freeze(buildBranchSeeds()),
    filterEntries: Object.freeze(FILTER_ENTRIES)
  };
})();

window.DASHBOARD_INSIGHTS_RECOMMENDATIONS = Object.freeze(DASHBOARD_INSIGHTS_RECOMMENDATIONS);

const DASHBOARD_STATIC_INSIGHTS_CONTENT = Object.freeze({
  groups: Object.freeze({
    "Sales Performance": Object.freeze({
      title: "Sales Performance",
      summary: "Revenue seasonality, weekday demand, and branch execution priorities for the dashboard presentation.",
      subjects: Object.freeze(["monthlyRevenueTrendChart", "salesByDayChart", "branchPerformancePie"])
    }),
    "Customer Insights": Object.freeze({
      title: "Customer Insights",
      summary: "Customer payment behavior, discount concentration, and sales channel opportunities for the dashboard presentation.",
      subjects: Object.freeze(["paymentRevenueBars", "customerTypeDiscountBars", "salesChannelBars"])
    }),
    "Product Performance": Object.freeze({
      title: "Product Performance",
      summary: "Product concentration, category diversification, and fulfillment quality for the dashboard presentation.",
      subjects: Object.freeze(["topProductsRevenueBars", "revenueByCategoryBars", "statusTransactionsBars"])
    })
  }),
  subjects: Object.freeze({
    monthlyRevenueTrendChart: Object.freeze({
      title: "Monthly Revenue Trend",
      group: "Sales Performance",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "Sales are low and unstable from January to August, then spike sharply from September to December."
        }),
        Object.freeze({
          label: "Impact",
          text: "The business relies heavily on peak months, leading to inconsistent cash flow."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Boost sales during low months through seasonal promotions and campaigns."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Identify low-performing months from Jan to Aug, launch promos such as discounts and bundles, introduce seasonal products like summer drinks and rainy-day pastries, and promote them through social media and in-store ads."
        })
      ])
    }),
    salesByDayChart: Object.freeze({
      title: "Sales by Day",
      group: "Sales Performance",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "Sales peak on Saturday but are significantly lower on weekdays, especially Thursday and Friday."
        }),
        Object.freeze({
          label: "Impact",
          text: "Uneven sales distribution leads to underutilized resources on weekdays."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Increase weekday traffic through targeted promotions."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Offer weekday discounts such as Buy 1 Get 1 Monday, create lunch or merienda bundles, partner with nearby offices and schools, and promote weekday deals online."
        })
      ])
    }),
    branchPerformancePie: Object.freeze({
      title: "Branch Performance",
      group: "Sales Performance",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "Revenue contribution is almost equal across branches, with no standout top performer."
        }),
        Object.freeze({
          label: "Impact",
          text: "This indicates a lack of competitive advantage or optimization per branch."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Analyze and replicate best-performing strategies across branches."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Identify top-performing branch practices, standardize successful strategies, train staff across branches, and monitor branch KPIs monthly."
        })
      ])
    }),
    paymentRevenueBars: Object.freeze({
      title: "Payment Methods",
      group: "Customer Insights",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "GCash dominates payments at 54.6 percent, while cash and bank transfer are underutilized."
        }),
        Object.freeze({
          label: "Impact",
          text: "Over-reliance on one payment method may limit customer flexibility."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Encourage diversified payment options."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Offer small discounts for cash payments, promote bank transfer for bulk orders, display payment options clearly at checkout, and educate customers on available methods."
        })
      ])
    }),
    customerTypeDiscountBars: Object.freeze({
      title: "Customer Type Discounts",
      group: "Customer Insights",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "PWD customers account for the highest discount share, followed by students and seniors."
        }),
        Object.freeze({
          label: "Impact",
          text: "High discounts reduce overall profit margins."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Balance discounts with profitability strategies."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Review the profit impact of discounts, adjust pricing slightly for discounted items, bundle discounted products, and promote high-margin products alongside discounted ones."
        })
      ])
    }),
    salesChannelBars: Object.freeze({
      title: "Sales Channel Mix",
      group: "Customer Insights",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "Sales are more concentrated in one channel, likely the physical store."
        }),
        Object.freeze({
          label: "Impact",
          text: "This creates a missed opportunity to expand revenue through other channels."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Strengthen underperforming sales channels."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Promote online ordering through Facebook and delivery apps, offer online-exclusive deals, improve delivery service, and run social media ads."
        })
      ])
    }),
    topProductsRevenueBars: Object.freeze({
      title: "Top Selling Products",
      group: "Product Performance",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "A few products dominate sales while others underperform."
        }),
        Object.freeze({
          label: "Impact",
          text: "Overdependence on top products increases risk if demand changes."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Boost low-performing products."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Bundle slow-moving items with bestsellers, offer discounts on low-selling products, improve product display, and gather customer feedback."
        })
      ])
    }),
    revenueByCategoryBars: Object.freeze({
      title: "Revenue by Category",
      group: "Product Performance",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "Cakes generate the highest revenue at 47.5 percent, while other categories contribute less."
        }),
        Object.freeze({
          label: "Impact",
          text: "Revenue is not well diversified across categories."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Strengthen lower-performing categories."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Promote bread, coffee, and pastries, introduce combo meals like cake plus coffee, highlight other categories in marketing, and add new variants."
        })
      ])
    }),
    statusTransactionsBars: Object.freeze({
      title: "Order Status",
      group: "Product Performance",
      insights: Object.freeze([
        Object.freeze({
          label: "Problem",
          text: "Some orders may be delayed, pending, or not completed efficiently."
        }),
        Object.freeze({
          label: "Impact",
          text: "This affects customer satisfaction and repeat purchases."
        })
      ]),
      recommendations: Object.freeze([
        Object.freeze({
          label: "Recommendation",
          text: "Improve the order fulfillment process."
        }),
        Object.freeze({
          label: "How to Solve It",
          text: "Monitor order processing time, train staff for faster service, implement an order tracking system, and ensure product availability."
        })
      ])
    })
  })
});

window.DASHBOARD_STATIC_INSIGHTS_CONTENT = DASHBOARD_STATIC_INSIGHTS_CONTENT;
