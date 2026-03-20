(function initDashboardUiLayer() {
  const ICONS = {
    "bi-list":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>',
    "bi-easel2":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 22h10"/><path d="M12 16v6"/><path d="m8 16-2.5 4"/><path d="m16 16 2.5 4"/><rect x="5" y="3" width="14" height="11" rx="2"/><path d="M8 7h8"/><path d="M8 10h5"/></svg>',
    "bi-arrows-fullscreen":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H3v5"/><path d="M16 3h5v5"/><path d="M21 16v5h-5"/><path d="M3 16v5h5"/><path d="m3 8 6-5"/><path d="m21 8-6-5"/><path d="m3 16 6 5"/><path d="m21 16-6 5"/></svg>',
    "bi-arrows-angle-expand":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5"/><path d="M15 4h5v5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/><path d="m4 9 6-6"/><path d="m20 9-6-6"/><path d="m4 15 6 6"/><path d="m20 15-6 6"/></svg>',
    "bi-fullscreen-exit":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3H3v6"/><path d="m3 3 7 7"/><path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="M9 21H3v-6"/><path d="m3 21 7-7"/><path d="M15 21h6v-6"/><path d="m21 21-7-7"/></svg>',
    "bi-arrow-counterclockwise":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    "bi-arrow-repeat":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a5 5 0 0 1 5-5h13"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a5 5 0 0 1-5 5H3"/></svg>',
    "bi-speedometer2":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14 16.5 9.5"/><path d="M20.4 15a9 9 0 1 0-16.8 0"/><path d="M12 18h.01"/><path d="M8.5 16.5h.01"/><path d="M15.5 16.5h.01"/><path d="M6.5 13.5h.01"/><path d="M17.5 13.5h.01"/></svg>',
    "bi-x-lg":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
  };

  const CLASS_MAP = [
    ["body", "min-h-[100dvh] overflow-x-hidden bg-[radial-gradient(circle_at_0_0,_#d8e2dc_0%,_transparent_34%),radial-gradient(circle_at_100%_0,_#fec5bb_0%,_transparent_30%),linear-gradient(180deg,_#f8edeb_0%,_#fae1dd_100%)] font-barlow text-coffee-text antialiased"],
    [".layout", "relative flex min-h-[100dvh] lg:h-[100dvh]"],
    [".content-shell", "min-h-[100dvh] min-w-0 flex-1 overflow-x-hidden lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden"],
    [".app-shell", "mx-auto flex min-h-[100dvh] w-full max-w-[1500px] min-w-0 flex-col p-4 lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden lg:p-5"],
    [".app-shell > main", "min-h-0 flex-1 overflow-visible lg:overflow-hidden"],
    [".panel-blue", "border border-[rgba(179,162,152,0.9)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.98)_0%,_rgba(248,237,235,0.98)_100%)] shadow-[0_14px_30px_rgba(107,88,79,0.12)]"],
    [".sidebar", "fixed inset-y-0 left-0 z-40 flex h-[100dvh] w-[240px] flex-none flex-col overflow-hidden border-r border-[rgba(114,104,99,0.24)] bg-[linear-gradient(180deg,_#ded6ce_0%,_#d8e2dc_100%)] px-3 py-4 text-[#4a3f3a] shadow-coffee transition-all duration-300 ease-out lg:sticky lg:translate-x-0 lg:shadow-none"],
    [".sidebar-header", "mb-5 flex items-center gap-3.5 px-1 py-1.5"],
    [".sidebar-logo", "grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_10px_20px_rgba(107,88,79,0.12)]"],
    [".sidebar-logo img", "block h-full w-full object-cover"],
    [".sidebar-meta", "min-w-0 flex-1"],
    [".sidebar-eyebrow", "m-0 text-[0.68rem] uppercase tracking-[0.08em] text-[#7a6e66]"],
    [".sidebar h2", "m-0 mt-0.5 text-[1rem] font-bold text-coffee-text"],
    [".sidebar-nav", "mt-1 grid min-h-0 gap-2 pb-2"],
    [".nav-link", "group flex min-h-[56px] items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-left font-semibold text-[#4a3f3a] no-underline transition duration-200 hover:translate-x-[1px] hover:border-[rgba(205,184,173,0.8)] hover:bg-[rgba(254,197,187,0.42)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#febe00]/50"],
    [".nav-link.active", "border-[rgba(203,169,78,0.45)] bg-[linear-gradient(180deg,_rgba(254,190,0,0.28)_0%,_rgba(254,197,187,0.2)_100%)] text-coffee-text shadow-[inset_0_0_0_1px_rgba(114,104,99,0.18),0_8px_18px_rgba(190,126,56,0.12)]"],
    [".nav-icon", "grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[rgba(176,154,143,0.24)] bg-[linear-gradient(180deg,_rgba(255,251,247,0.98)_0%,_rgba(247,228,220,0.94)_100%)] text-[#4a3f3a] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_14px_rgba(107,88,79,0.08)]"],
    [".nav-link.active .nav-icon", "bg-[rgba(254,190,0,0.35)]"],
    [".nav-icon svg", "h-4.5 w-4.5 stroke-current"],
    [".nav-label", "truncate text-[0.88rem] leading-5"],
    [".coffee-hero", "mb-4 flex min-h-[76px] flex-wrap items-center gap-3 rounded-coffee-lg border border-[rgba(184,168,158,0.92)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.98)_0%,_rgba(248,237,235,0.98)_100%)] px-3.5 py-2.5 shadow-[0_16px_34px_rgba(107,88,79,0.14)]"],
    [".sidebar-toggle", "grid h-[46px] w-[46px] shrink-0 place-items-center rounded-2xl border-2 border-[rgba(176,154,143,0.95)] bg-[linear-gradient(180deg,_#fff8f6_0%,_#f7e4e0_100%)] text-base font-semibold text-coffee-text shadow-[0_8px_16px_rgba(107,88,79,0.14)] transition duration-200 hover:-translate-y-px hover:border-coffee-orange hover:bg-[linear-gradient(180deg,_#fff5e8_0%,_#ffd9cf_100%)] hover:shadow-[0_12px_24px_rgba(190,126,56,0.18)]"],
    [".hero-brand", "grid h-[46px] w-[46px] shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,_#febe00,_#fec5bb)] text-[1.55rem] shadow-[0_8px_18px_rgba(190,126,56,0.18)]"],
    [".hero-title-wrap", "min-w-0 flex-1"],
    [".hero-title-wrap h1", "m-0 text-[clamp(1.08rem,1.8vw,1.55rem)] font-extrabold uppercase tracking-[0.04em] text-coffee-text [text-shadow:0_1px_0_rgba(255,255,255,0.55)]"],
    [".hero-subtitle", "m-0 text-[0.82rem] text-coffee-muted"],
    [".storage-status-note", "mt-1 inline-flex flex-wrap items-center gap-1 rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold tracking-[0.02em] shadow-[0_6px_14px_rgba(107,88,79,0.08)]"],
    [".storage-status-note strong", "font-extrabold uppercase tracking-[0.06em]"],
    [".storage-status-note.is-indexeddb", "border-[rgba(111,138,121,0.45)] bg-[rgba(216,226,220,0.82)] text-[#345244]"],
    [".storage-status-note.is-seed", "border-[rgba(190,126,56,0.34)] bg-[rgba(255,245,235,0.92)] text-[#8a561b]"],
    [".storage-status-note.is-local", "border-[rgba(159,79,72,0.28)] bg-[rgba(250,225,221,0.92)] text-[#7d4540]"],
    [".storage-status-note.is-warning", "border-[rgba(168,88,82,0.36)] bg-[rgba(216,132,126,0.16)] text-[#8f3831]"],
    [".hero-actions-wrap", "ml-auto flex flex-wrap items-center gap-2 rounded-[20px] border border-[rgba(208,194,186,0.82)] bg-white/55 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"],
    [".hero-actions", "grid h-[46px] w-[46px] place-items-center rounded-2xl border-2 border-[rgba(176,154,143,0.95)] bg-[linear-gradient(180deg,_#fff8f6_0%,_#f7e4e0_100%)] text-coffee-text shadow-[0_8px_16px_rgba(107,88,79,0.14)] transition duration-200 hover:-translate-y-px hover:border-coffee-orange hover:bg-[linear-gradient(180deg,_#fff5e8_0%,_#ffd9cf_100%)] hover:shadow-[0_12px_24px_rgba(190,126,56,0.18)]"],
    [".hero-actions svg, .hero-actions i svg, .sidebar-toggle svg, .sidebar-toggle i svg", "h-[19px] w-[19px]"],
    [".coffee-main-grid", "grid min-h-0 min-w-0 gap-4 lg:h-full lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:overflow-hidden"],
    [".filter-rail", "flex min-h-0 min-w-0 flex-col gap-3 rounded-coffee border border-[rgba(184,168,158,0.92)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.96)_0%,_rgba(248,237,235,0.96)_100%)] p-3.5 shadow-[0_16px_34px_rgba(107,88,79,0.13)] lg:sticky lg:top-5 lg:overflow-hidden"],
    [".filter-group", "rounded-xl border border-[rgba(199,184,176,0.95)] bg-[linear-gradient(180deg,_rgba(255,250,248,0.86)_0%,_rgba(250,225,221,0.9)_100%)] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"],
    [".filter-head", "mb-1 text-[0.72rem] font-bold uppercase tracking-[0.09em] text-coffee-muted"],
    [".date-range-wrap", "grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"],
    [".date-range-clear", "sm:col-span-2 lg:col-span-1 xl:col-span-2"],
    ["#timeframePicker", "grid gap-2"],
    [".period-toolbar", "flex flex-wrap items-center gap-2"],
    [".chip-stack", "flex flex-wrap gap-2"],
    [".chip-grid", "grid grid-cols-2 gap-2"],
    [".chip-btn", "inline-flex items-center justify-center rounded-full border-2 border-[rgba(182,164,154,0.92)] bg-[linear-gradient(180deg,_#fff8f6_0%,_#f7e8e4_100%)] px-3 py-1.5 text-sm font-semibold text-coffee-text shadow-[0_5px_12px_rgba(107,88,79,0.08)] transition duration-200 hover:-translate-y-px hover:border-coffee-orange/80 hover:bg-[linear-gradient(180deg,_#fff5eb_0%,_#ffd8ca_100%)] hover:shadow-[0_10px_20px_rgba(190,126,56,0.16)]"],
    [".chip-btn.active", "border-coffee-orange bg-[linear-gradient(180deg,_#ffd56a_0%,_#febe00_100%)] text-coffee-text shadow-[0_10px_22px_rgba(190,126,56,0.2)]"],
    [".month-chip", "w-full"],
    [".dashboard-content", "grid min-h-0 min-w-0 content-start gap-3 overflow-hidden lg:pr-1"],
    [".dashboard-home", "grid min-h-0 content-start gap-3"],
    [".insights-content", "grid min-h-0 content-start gap-3"],
    [".kpi-strip", "grid auto-cols-[minmax(180px,1fr)] grid-flow-col gap-3 overflow-x-auto overflow-y-hidden pb-1"],
    [".stat-card", "flex min-h-[108px] flex-col justify-between rounded-coffee border border-[rgba(184,168,158,0.92)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.98)_0%,_rgba(248,237,235,0.98)_100%)] p-4 shadow-[0_14px_30px_rgba(107,88,79,0.12)]"],
    [".stat-top", "flex items-start justify-between"],
    [".stat-icon", "inline-flex min-w-[48px] items-center justify-center rounded-full border border-coffee-orange bg-coffee-blue px-2.5 py-1 text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#b36d00]"],
    [".stat-card p", "m-0 text-sm leading-5 text-coffee-muted"],
    [".stat-card h2", "mt-2 text-[clamp(1.1rem,2vw,1.6rem)] font-extrabold text-coffee-text"],
    [".all-charts-view", "grid min-h-0 gap-3 overflow-y-auto overflow-x-hidden pr-1"],
    [".viz-grid-top, .viz-grid-bottom, .insights-grid", "grid min-w-0 gap-3 [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]"],
    [".viz-grid-top", ""],
    [".viz-grid-bottom", ""],
    [".viz-panel", "relative flex min-h-[240px] min-w-0 flex-col overflow-hidden rounded-coffee border border-[rgba(184,168,158,0.92)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.98)_0%,_rgba(248,237,235,0.98)_100%)] p-3 shadow-[0_14px_30px_rgba(107,88,79,0.12)]"],
    [".chart-card-head", "mb-3 grid gap-1 border-b border-coffee-line/80 pb-3"],
    [".chart-card-head h3", "m-0 text-[0.95rem] font-bold text-coffee-text"],
    [".chart-subtitle", "m-0 text-xs leading-5 text-coffee-muted"],
    [".viz-bars", "grid min-h-0 content-start gap-3 overflow-auto"],
    [".empty-state", "rounded-xl border border-dashed border-coffee-line bg-white/45 px-4 py-6 text-center text-sm text-coffee-muted"],
    [".city-legend", "mt-3 grid max-w-full gap-2 overflow-auto"],
    [".city-legend > div", "flex items-center gap-2 text-sm text-coffee-muted"],
    [".city-legend > div > span", "inline-block h-3 w-3 shrink-0 rounded-full"],
    [".hbar-row", "grid items-center gap-3 md:grid-cols-[minmax(120px,1fr)_minmax(180px,2fr)_minmax(88px,auto)]"],
    [".hbar-label", "text-sm font-semibold text-coffee-text"],
    [".hbar-track", "h-3 overflow-hidden rounded-full bg-coffee-line"],
    [".hbar-fill", "h-full rounded-full bg-gradient-to-r from-coffee-blue to-coffee-orange"],
    [".hbar-value", "text-right text-sm font-semibold text-coffee-muted"],
    [".insight-donut-layout", "grid items-center gap-4 lg:grid-cols-[minmax(170px,220px)_minmax(0,1fr)]"],
    [".insight-donut-shell", "grid place-items-center"],
    [".insight-donut-chart", "relative grid h-[180px] w-[180px] place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(114,104,99,0.08)]"],
    [".insight-donut-core", "grid h-[92px] w-[92px] place-items-center rounded-full bg-coffee-bg text-center shadow-[0_10px_18px_rgba(107,88,79,0.12)]"],
    [".insight-donut-core span", "text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-coffee-muted"],
    [".insight-donut-core strong", "text-sm font-extrabold text-coffee-text"],
    [".insight-legend", "grid gap-2"],
    [".insight-legend-row", "flex items-start gap-3 rounded-xl border border-[rgba(201,186,178,0.8)] bg-white/60 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]"],
    [".insight-swatch", "mt-1 inline-block h-3 w-3 shrink-0 rounded-full"],
    [".insight-legend-copy", "grid gap-0.5"],
    [".insight-legend-copy strong", "text-sm font-semibold text-coffee-text"],
    [".insight-legend-copy span", "text-xs leading-5 text-coffee-muted"],
    [".insight-sidebars", "grid gap-3"],
    [".insight-sidebar-row", "grid gap-2.5"],
    [".insight-sidebar-meta", "flex items-center justify-between gap-3"],
    [".insight-sidebar-meta strong", "text-sm font-semibold text-coffee-text"],
    [".insight-sidebar-meta span", "text-xs leading-5 text-coffee-muted"],
    [".insight-sidebar-track", "h-3 overflow-hidden rounded-full bg-coffee-line"],
    [".insight-sidebar-fill", "h-full rounded-full"],
    [".top-products-list", "grid gap-3"],
    [".top-product-row", "grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-[20px] border border-[rgba(196,174,160,0.46)] bg-[linear-gradient(180deg,_rgba(255,252,248,0.96)_0%,_rgba(248,240,233,0.96)_100%)] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]"],
    [".top-product-rank", "grid h-11 w-11 place-items-center self-start rounded-2xl border border-[rgba(176,154,143,0.32)] bg-[linear-gradient(180deg,_rgba(255,245,235,0.98)_0%,_rgba(247,228,220,0.95)_100%)] text-[0.76rem] font-extrabold tracking-[0.08em] text-coffee-text"],
    [".top-product-main", "grid min-w-0 gap-2"],
    [".top-product-head", "flex flex-wrap items-start justify-between gap-2"],
    [".top-product-name", "block min-w-0 text-sm font-bold leading-5 text-coffee-text"],
    [".top-product-value", "inline-flex shrink-0 items-center rounded-full border border-[rgba(184,141,105,0.24)] bg-white/80 px-2.5 py-1 text-[0.75rem] font-extrabold text-coffee-text shadow-[0_8px_18px_rgba(90,70,57,0.08)]"],
    [".top-product-track", "h-2.5 overflow-hidden rounded-full bg-[rgba(223,210,197,0.9)]"],
    [".top-product-fill", "h-full rounded-full"],
    [".top-product-meta", "flex flex-wrap items-center justify-between gap-2 text-[0.76rem] font-semibold text-coffee-muted"],
    [".revenue-category-list", "grid gap-3"],
    [".revenue-category-card", "grid gap-2.5 rounded-[20px] border border-[rgba(196,174,160,0.46)] bg-[linear-gradient(180deg,_rgba(255,252,248,0.96)_0%,_rgba(248,240,233,0.96)_100%)] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]"],
    [".revenue-category-top", "flex flex-wrap items-start justify-between gap-3"],
    [".revenue-category-copy", "grid gap-1"],
    [".revenue-category-copy strong", "text-sm font-bold tracking-[0.04em] text-coffee-text"],
    [".revenue-category-copy span", "text-[0.78rem] font-semibold text-coffee-muted"],
    [".revenue-category-value", "inline-flex items-center rounded-full border border-[rgba(184,141,105,0.24)] bg-white/82 px-3 py-1 text-[0.78rem] font-extrabold text-coffee-text shadow-[0_8px_18px_rgba(90,70,57,0.08)]"],
    [".revenue-category-track", "h-3 overflow-hidden rounded-full bg-[rgba(223,210,197,0.9)]"],
    [".revenue-category-fill", "h-full rounded-full"],
    [".insight-columns", "grid grid-cols-2 gap-3 md:grid-cols-3"],
    [".insight-column", "grid items-end gap-2 rounded-xl border border-coffee-line/70 bg-white/45 px-3 py-3 text-center"],
    [".insight-column-bar", "mx-auto w-full max-w-[72px] self-end rounded-t-[18px]"],
    [".insight-column-value", "text-xs font-semibold text-coffee-muted"],
    [".detail-chart-view", "grid min-h-0 gap-3"],
    [".detail-chart-view .viz-panel", "min-h-[320px]"],
    ["#salesPerformanceDetail", "lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1.05fr)] lg:grid-rows-2"],
    [".sales-performance-monthly", "lg:col-start-1 lg:row-start-1"],
    [".sales-performance-daily", "lg:col-start-1 lg:row-start-2"],
    [".sales-performance-branch", "lg:col-start-2 lg:row-span-2"],
    ["#customerInsightsDetail", "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:grid-rows-2"],
    [".customer-insights-payment", "lg:col-start-1 lg:row-span-2"],
    [".customer-insights-discounts", "lg:col-start-2 lg:row-start-1"],
    [".customer-insights-channel", "lg:col-start-2 lg:row-start-2"],
    ["#productPerformanceDetail", "lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1.05fr)] lg:grid-rows-2"],
    [".product-performance-top", "lg:col-start-1 lg:row-start-1"],
    [".product-performance-status", "lg:col-start-2 lg:row-span-2"],
    [".product-performance-category", "lg:col-start-1 lg:row-start-2"],
    ["#singleChartDetail", "grid gap-4 pb-6"],
    ["#singleChartDetail .viz-panel", "mx-auto w-full max-w-[1120px]"],
    ["#singleChartDetail .single-chart-monthly", "relative max-w-[1260px] rounded-coffee-xl bg-[linear-gradient(180deg,_rgba(252,239,236,0.98)_0%,_rgba(248,237,235,1)_100%)] px-6 py-6 shadow-coffee-lg before:pointer-events-none before:absolute before:inset-[10px] before:rounded-[20px] before:border before:border-[rgba(222,214,206,0.85)] before:content-['']"],
    ["#singleChartDetail .single-chart-monthly svg", "mx-auto min-h-[360px] w-full max-w-[1020px]"],
    [".insight-recommendation-section", "min-h-0 rounded-coffee border border-coffee-line bg-coffee-bg p-4 shadow-coffee"],
    [".insight-recommendation-head", "mb-3 grid gap-1"],
    [".insight-recommendation-head h2, .insight-recommendation-head h3", "m-0 text-lg font-bold text-coffee-text"],
    [".insight-recommendation-head p", "m-0 text-sm leading-6 text-coffee-muted"],
    [".insight-board", "grid min-h-0 gap-3 xl:grid-cols-2"],
    [".insight-board-panel", "min-h-0 rounded-xl border border-coffee-line/80 bg-white/45 p-3"],
    [".insight-board-head", "mb-3 border-b border-coffee-line/70 pb-2"],
    [".insight-board-head h3", "m-0 text-base font-bold text-coffee-text"],
    [".insight-board-column", "min-h-0"],
    [".insight-board-scroll", "grid min-h-0 gap-3 overflow-y-auto overflow-x-hidden"],
    [".insight-recommendation-grid", "grid gap-3"],
    [".insight-recommendation-card", "rounded-coffee border border-[rgba(184,168,158,0.92)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.98)_0%,_rgba(248,237,235,0.98)_100%)] p-4 shadow-[0_14px_30px_rgba(107,88,79,0.12)]"],
    [".insight-recommendation-card h3", "m-0 mb-3 text-base font-bold text-coffee-text"],
    [".insight-detail-list", "grid gap-2.5"],
    [".insight-detail-item", "rounded-xl border border-coffee-line/70 bg-white/55 px-3 py-2.5"],
    [".insight-detail-item p", "m-0 text-sm leading-6 text-coffee-text"],
    [".insight-detail-label", "mb-1 inline-block text-[0.68rem] font-bold uppercase tracking-[0.08em] text-coffee-muted"],
    [".dashboard-insights-modal", "fixed inset-0 z-[1200] grid place-items-center p-3 opacity-0 transition duration-200"],
    [".dashboard-insights-backdrop", "absolute inset-0 bg-[rgba(50,40,35,0.68)] backdrop-blur-[8px]"],
    [".dashboard-insights-dialog", "relative z-[1] grid w-full max-w-[1080px] gap-4 overflow-hidden rounded-[28px] border border-[rgba(114,104,99,0.18)] bg-[linear-gradient(180deg,_rgba(255,251,247,0.99)_0%,_rgba(245,236,227,0.98)_100%)] p-4 shadow-coffee-modal max-h-[min(90vh,90dvh)] lg:p-5"],
    [".dashboard-insights-modal-head", "flex items-start justify-between gap-4 border-b border-coffee-line/70 pb-4"],
    [".dashboard-insights-title-wrap", "grid gap-2"],
    [".dashboard-insights-eyebrow", "m-0 text-[0.72rem] font-extrabold uppercase tracking-[0.08em] text-[#7a6e66]"],
    [".dashboard-insights-title-wrap h2", "m-0 text-[clamp(1.2rem,2vw,1.65rem)] font-extrabold uppercase tracking-[0.04em] text-coffee-text"],
    [".dashboard-insights-title-wrap p", "m-0 max-w-[72ch] text-sm leading-6 text-coffee-muted"],
    [".dashboard-insights-context", "flex flex-wrap items-center gap-2 pt-1"],
    [".dashboard-insights-badge", "inline-flex items-center rounded-full border border-[rgba(184,141,105,0.24)] bg-white/78 px-3 py-1.5 text-[0.72rem] font-semibold tracking-[0.02em] text-coffee-text shadow-[0_8px_18px_rgba(90,70,57,0.08)]"],
    [".dashboard-insights-close", "grid h-[46px] w-[46px] shrink-0 place-items-center rounded-2xl border border-coffee-line bg-coffee-surface text-coffee-text transition hover:border-coffee-orange hover:bg-coffee-blue"],
    [".dashboard-insights-modal-body", "grid min-h-0 gap-4 overflow-y-auto pr-1 lg:grid-cols-2 lg:items-start"],
    [".card-zoom-overlay", "fixed inset-0 z-[2000] hidden items-center justify-center p-4"],
    [".card-zoom-backdrop", "absolute inset-0 bg-[rgba(63,57,53,0.7)] backdrop-blur-sm"],
    [".card-zoom-dialog", "relative z-[1] flex max-h-[calc(100dvh-24px)] w-[min(1400px,calc(100vw-24px))] flex-col gap-3"],
    [".card-zoom-exit", "inline-flex items-center gap-2 self-end rounded-xl border border-coffee-line bg-coffee-surface px-3.5 py-2 font-semibold text-coffee-text transition hover:border-coffee-orange hover:bg-coffee-blue"],
    [".card-zoom-content", "min-h-0 overflow-auto overscroll-contain"],
    [".card-zoom-content .zoom-clone", "min-h-[min(820px,calc(100vh-96px))] w-full cursor-default"],
    [".card-zoom-content .zoom-clone.viz-panel, .card-zoom-content .zoom-clone.chart-card, .card-zoom-content .zoom-clone.stat-card, .card-zoom-content .zoom-clone.insight-card", "rounded-[22px] p-6"],
    [".panel", "min-h-0 min-w-0 rounded-coffee border border-[rgba(184,168,158,0.92)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.98)_0%,_rgba(248,237,235,0.98)_100%)] p-4 shadow-[0_14px_30px_rgba(107,88,79,0.12)]"],
    [".panel-head", "mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-coffee-line/80 pb-3"],
    [".panel-head h3", "m-0 text-lg font-bold text-coffee-text"],
    [".panel-head p", "m-0 text-sm text-coffee-muted"],
    [".editor-grid", "grid min-h-0 gap-4 lg:h-full lg:grid-rows-[auto_minmax(0,1fr)] lg:overflow-hidden"],
    [".grid-toolbar", "flex flex-wrap items-center gap-2"],
    [".save-status", "text-sm font-semibold text-coffee-muted"],
    [".save-status.pending", "text-coffee-danger"],
    [".table-wrap", "min-w-0 max-w-full overflow-auto overscroll-contain rounded-xl border border-[rgba(189,173,164,0.92)] bg-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]"],
    ["table", "w-max min-w-full border-separate border-spacing-0 text-sm"],
    ["thead th", "sticky top-0 z-10 border-b border-coffee-line bg-[#f4e7e4] px-3 py-2 text-left text-[0.72rem] font-bold uppercase tracking-[0.06em] text-coffee-muted"],
    ["tbody td", "border-b border-coffee-line/60 px-3 py-2 align-top text-coffee-text"],
    ["tbody tr:hover", "bg-white/50"],
    [".grid-input, .grid-select, .form-control, .form-select, .page-size-select", "w-full rounded-xl border border-coffee-line bg-coffee-bg px-3 py-2 text-sm text-coffee-text shadow-none outline-none transition focus:border-coffee-orange focus:ring-2 focus:ring-coffee-orange/25"],
    [".table-pagination", "mt-3 shrink-0 flex flex-wrap items-center justify-between gap-3"],
    [".pagination-meta", "text-sm text-coffee-muted"],
    [".pagination-controls", "flex flex-wrap items-center gap-2 text-sm text-coffee-muted"],
    [".btn", "inline-flex items-center justify-center rounded-xl border-2 px-3 py-2 text-sm font-semibold shadow-[0_8px_16px_rgba(107,88,79,0.1)] transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-coffee-orange/35 disabled:cursor-not-allowed disabled:opacity-50"],
    [".btn-sm", "px-2.5 py-1.5 text-xs"],
    [".btn-outline-secondary", "border-[rgba(176,154,143,0.96)] bg-[linear-gradient(180deg,_#fff8f6_0%,_#f7e4e0_100%)] text-coffee-text hover:-translate-y-px hover:border-coffee-orange hover:bg-[linear-gradient(180deg,_#fff5eb_0%,_#ffd8ca_100%)] hover:shadow-[0_12px_24px_rgba(190,126,56,0.18)]"],
    [".btn-primary", "border-[#cb8e07] bg-[linear-gradient(180deg,_#ffd56a_0%,_#febe00_100%)] text-coffee-text hover:-translate-y-px hover:bg-[linear-gradient(180deg,_#ffdf86_0%,_#ffc520_100%)] hover:shadow-[0_12px_24px_rgba(190,126,56,0.22)]"],
    [".btn-success", "border-[#87a494] bg-[linear-gradient(180deg,_#e7efe9_0%,_#d8e2dc_100%)] text-coffee-text hover:-translate-y-px hover:bg-[linear-gradient(180deg,_#eef5f0_0%,_#dbe8e1_100%)] hover:shadow-[0_12px_24px_rgba(111,138,121,0.18)]"],
    [".btn-danger", "border-[#a85852] bg-[linear-gradient(180deg,_#d8847e_0%,_#c86e66_100%)] text-white hover:-translate-y-px hover:bg-[linear-gradient(180deg,_#cc746d_0%,_#b85c53_100%)] hover:shadow-[0_12px_24px_rgba(168,88,82,0.22)]"],
    [".btn-muted", "bg-white/45"],
    [".pivot-controls", "mb-4 shrink-0 grid gap-2 md:grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center"],
    [".pivot-controls label, .pagination-controls label", "text-[0.72rem] font-semibold uppercase tracking-[0.05em] text-coffee-muted"],
    [".pivot-kpi-strip", "mb-4 shrink-0 grid gap-3 sm:grid-cols-3"],
    [".pivot-kpi-card", "rounded-coffee border border-[rgba(184,168,158,0.92)] bg-[linear-gradient(180deg,_rgba(250,225,221,0.98)_0%,_rgba(248,237,235,0.98)_100%)] p-4 shadow-[0_14px_30px_rgba(107,88,79,0.12)]"],
    [".pivot-kpi-card p", "m-0 text-sm text-coffee-muted"],
    [".pivot-kpi-card h4", "mt-2 text-xl font-bold text-coffee-text"],
    [".badge", "inline-flex items-center rounded-full border-2 border-[rgba(193,178,169,0.9)] bg-[linear-gradient(180deg,_rgba(255,255,255,0.92)_0%,_rgba(247,232,226,0.92)_100%)] px-2.5 py-1 text-xs font-semibold text-coffee-text shadow-[0_6px_14px_rgba(107,88,79,0.08)]"],
    [".app-footer", "mt-4 shrink-0 text-center text-sm text-coffee-muted lg:mt-3"],
    ["svg", "block w-full max-w-full overflow-hidden"],
    ["#monthlyRevenueTrendChart, #salesByDayChart, #branchPerformancePie", "min-h-[220px] max-w-full"],
    ["#topProductsRevenueBars", "max-h-[280px] overflow-y-auto overscroll-contain pr-1"],
    [".dashboard-modal-card-trigger", "cursor-pointer"],
    [".dashboard-modal-card-trigger:focus-visible", "outline-none ring-2 ring-coffee-orange/55 ring-offset-2 ring-offset-coffee-bg"],
    [".zoomable-card", "cursor-zoom-in"],
    [".is-hidden-section", "hidden"]
  ];

  const DESIGN_STYLE_ID = "dashboard-design-system";
  const DESIGN_STYLE_TEXT = `
    :root {
      --font-ui: "Barlow", sans-serif;
      --font-display: "Fraunces", Georgia, serif;
      --fs-hero: clamp(1.75rem, 2.3vw, 2.45rem);
      --fs-title: 1.18rem;
      --fs-section: 1rem;
      --fs-body: 0.94rem;
      --fs-caption: 0.76rem;
      --lh-tight: 1.1;
      --lh-body: 1.55;
      --ls-tight: -0.02em;
      --ls-wide: 0.08em;
      --space-1: 0.35rem;
      --space-2: 0.5rem;
      --space-3: 0.75rem;
      --space-4: 1rem;
      --space-5: 1.25rem;
      --space-6: 1.5rem;
      --radius-card: 22px;
      --radius-pill: 999px;
      --shadow-soft: 0 14px 28px rgba(90, 70, 57, 0.1);
      --shadow-card: 0 18px 42px rgba(90, 70, 57, 0.14);
      --shadow-hover: 0 22px 48px rgba(90, 70, 57, 0.18);
      --surface-base: linear-gradient(180deg, rgba(255,249,243,0.98) 0%, rgba(247,241,234,0.98) 100%);
      --surface-strong: linear-gradient(180deg, rgba(255,252,248,0.98) 0%, rgba(245,236,227,0.98) 100%);
      --line-strong: rgba(196, 174, 160, 0.72);
      --text-main: #2f2925;
      --text-muted: #6f635b;
      --accent-warm: #d89c34;
      --accent-soft: #f1d3cb;
      --accent-deep: #8f5347;
      --accent-sage: #dce7df;
      --accent-highlight: #f4bf59;
      --chart-1: #b05a46;
      --chart-2: #d89c34;
      --chart-3: #7b9a88;
      --chart-4: #cc7a5d;
      --chart-5: #8b6f63;
      --chart-grid: rgba(143, 118, 101, 0.16);
    }

    body,
    button,
    input,
    select,
    textarea {
      font-family: var(--font-ui);
      color: var(--text-main);
    }

    .sidebar,
    .panel-blue,
    .panel,
    .viz-panel,
    .stat-card,
    .insight-recommendation-section,
    .pivot-kpi-card,
    .dashboard-insights-dialog {
      border-color: var(--line-strong);
      background: var(--surface-base);
      box-shadow: var(--shadow-card);
    }

    .sidebar {
      background: linear-gradient(180deg, #f0e5db 0%, #e6ddd2 100%);
    }

    .sidebar-header,
    .hero-actions-wrap,
    .filter-group,
    .insight-board-panel,
    .insight-recommendation-card,
    .insight-detail-item,
    .pivot-kpi-card,
    .city-legend > div,
    .insight-legend-row {
      border-radius: 18px;
    }

    .sidebar h2,
    .hero-title-wrap h1,
    .panel-head h3,
    .chart-card-head h3,
    .insight-recommendation-head h2,
    .insight-recommendation-head h3,
    .insight-board-head h3,
    .dashboard-insights-title-wrap h2,
    .dashboard-insights-modal-head h2 {
      font-family: var(--font-display);
      letter-spacing: var(--ls-tight);
      color: var(--text-main);
    }

    .hero-title-wrap h1 {
      font-size: var(--fs-hero);
      font-weight: 700;
      line-height: var(--lh-tight);
    }

    .panel-head h3,
    .chart-card-head h3,
    .insight-recommendation-head h2,
    .insight-recommendation-head h3,
    .insight-board-head h3,
    .dashboard-insights-title-wrap h2 {
      font-size: var(--fs-title);
      font-weight: 650;
      line-height: 1.2;
    }

    .sidebar-eyebrow,
    .filter-head,
    .dashboard-insights-eyebrow,
    .insight-detail-label,
    .pivot-controls label,
    .pagination-controls label,
    thead th {
      font-size: var(--fs-caption);
      line-height: 1.35;
      letter-spacing: var(--ls-wide);
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .hero-subtitle,
    .chart-subtitle,
    .panel-head p,
    .insight-recommendation-head p,
    .dashboard-insights-title-wrap p,
    .dashboard-insights-modal-head p,
    .stat-card p,
    .pivot-kpi-card p,
    .pagination-meta,
    .save-status,
    .app-footer {
      font-size: var(--fs-body);
      line-height: var(--lh-body);
      color: var(--text-muted);
    }

    .nav-link,
    .btn,
    .chip-btn,
    .badge {
      font-size: 0.84rem;
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    .coffee-hero {
      padding: 1rem 1.25rem;
      border-radius: 28px;
      background: linear-gradient(135deg, rgba(255,248,242,0.98) 0%, rgba(244,233,224,0.98) 100%);
    }

    .sidebar-header {
      margin-bottom: 1.35rem;
    }

    .nav-link {
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.52);
    }

    .nav-link:hover {
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.72), 0 12px 22px rgba(90, 70, 57, 0.08);
    }

    .nav-link.active {
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.72), 0 14px 24px rgba(176, 90, 70, 0.12);
    }

    .nav-icon {
      transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease, border-color 160ms ease;
    }

    .nav-link:hover .nav-icon {
      transform: translateY(-1px);
      border-color: rgba(216, 156, 52, 0.26);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.86), 0 10px 18px rgba(90, 70, 57, 0.12);
    }

    .hero-brand {
      box-shadow: 0 16px 28px rgba(216, 156, 52, 0.22);
    }

    .hero-actions,
    .sidebar-toggle,
    .btn {
      min-height: 44px;
      border-radius: 16px;
    }

    .filter-group {
      background: var(--surface-strong);
      box-shadow: var(--shadow-soft);
      padding: 0.95rem;
    }

    .filter-rail {
      position: relative;
      isolation: isolate;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    .filter-rail::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      border-radius: inherit;
      background: inherit;
      box-shadow: inherit;
      pointer-events: none;
    }

    .filter-rail-scroll {
      display: grid;
      flex: 1 1 auto;
      min-height: 0;
      max-height: 100%;
      align-content: start;
      gap: 0.75rem;
      overflow-y: auto;
      overflow-x: hidden;
      overscroll-behavior: contain;
      padding-right: 0.15rem;
    }

    #monthFilter {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .filter-head {
      margin-bottom: 0.65rem;
    }

    .chip-stack,
    .chip-grid {
      gap: 0.7rem;
    }

    .chip-btn {
      position: relative;
      min-height: 42px;
      min-width: 92px;
      justify-content: center;
      border-radius: var(--radius-pill);
      border: 1.5px solid rgba(168, 145, 128, 0.58);
      background: rgba(255, 252, 248, 0.92);
      padding: 0.7rem 1rem;
      color: var(--text-main);
      box-shadow: 0 8px 18px rgba(90, 70, 57, 0.08);
      transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease, background 160ms ease, color 160ms ease;
    }

    .chip-btn:hover:not(.active) {
      transform: translateY(-1px);
      border-color: rgba(216, 156, 52, 0.45);
      background: rgba(255, 248, 240, 0.98);
      box-shadow: 0 10px 20px rgba(90, 70, 57, 0.12);
    }

    .chip-btn.active {
      border-color: rgba(176, 90, 70, 0.78);
      background: linear-gradient(135deg, rgba(255, 233, 202, 0.98) 0%, rgba(244, 191, 89, 0.98) 100%);
      color: #5f372d;
      font-weight: 700;
      box-shadow: 0 14px 24px rgba(176, 90, 70, 0.18);
    }

    .chip-btn.active::after {
      content: "";
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: currentColor;
      box-shadow: 0 0 0 4px rgba(255,255,255,0.38);
      margin-left: 0.55rem;
      flex: 0 0 auto;
    }

    .kpi-strip {
      align-items: stretch;
      grid-auto-columns: minmax(220px, 1fr);
      padding-bottom: 0.35rem;
    }

    .stat-card {
      min-height: 176px;
      padding: 1.1rem 1.15rem;
      border-radius: var(--radius-card);
      background: linear-gradient(180deg, rgba(255,252,248,0.98) 0%, rgba(244,237,229,0.98) 100%);
      box-shadow: var(--shadow-card);
    }

    .stat-card .stat-top {
      margin-bottom: 1rem;
    }

    .stat-icon {
      min-width: 56px;
      min-height: 56px;
      padding: 0;
      border-width: 1.5px;
      border-color: rgba(216, 156, 52, 0.55);
      background: linear-gradient(135deg, rgba(244,205,195,0.95) 0%, rgba(255,239,214,0.98) 100%);
      font-size: 0.76rem;
      letter-spacing: 0.08em;
      color: var(--accent-deep);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.7), 0 12px 22px rgba(90, 70, 57, 0.1);
    }

    .stat-card p {
      margin-bottom: 0.35rem;
      font-size: 0.84rem;
      font-weight: 600;
      line-height: 1.45;
      letter-spacing: 0.01em;
    }

    .stat-card h2 {
      margin-top: auto;
      font-size: clamp(1.7rem, 2.1vw, 2.3rem);
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.04em;
      color: var(--text-main);
    }

    .viz-panel {
      min-height: 360px;
      padding: 1rem 1rem 1.1rem;
      border-radius: var(--radius-card);
      transition: transform 180ms ease, box-shadow 180ms ease;
    }

    .viz-panel:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-hover);
    }

    .chart-card-head {
      margin-bottom: 0.85rem;
      padding-bottom: 0.8rem;
      border-bottom-color: rgba(196, 174, 160, 0.6);
    }

    .chart-card-head h3 {
      font-size: 1.02rem;
      font-weight: 650;
    }

    .chart-subtitle {
      font-size: 0.8rem;
      line-height: 1.45;
    }

    .viz-bars {
      gap: 0.9rem;
      padding-right: 0.2rem;
    }

    .hbar-row {
      gap: 0.8rem;
      padding: 0.85rem 0.9rem;
      border: 1px solid rgba(196, 174, 160, 0.48);
      border-radius: 18px;
      background: rgba(255, 251, 246, 0.88);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.72);
    }

    .hbar-label,
    .insight-legend-copy strong,
    .insight-sidebar-meta strong {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .hbar-track,
    .insight-sidebar-track {
      height: 12px;
      background: rgba(223, 210, 197, 0.9);
    }

    .hbar-fill,
    .insight-sidebar-fill,
    .insight-column-bar {
      background-image: linear-gradient(90deg, var(--chart-4) 0%, var(--chart-2) 100%);
      box-shadow: inset 0 -1px 0 rgba(255,255,255,0.22);
    }

    .hbar-value,
    .insight-sidebar-meta span,
    .insight-column-value {
      font-size: 0.79rem;
      font-weight: 700;
      color: var(--text-muted);
    }

    .top-product-name {
      text-wrap: balance;
    }

    .top-product-row:hover,
    .revenue-category-card:hover,
    [data-insight-key="statusTransactionsBars"] .insight-legend-row:hover {
      transform: translateY(-1px);
      box-shadow: 0 14px 28px rgba(90, 70, 57, 0.1);
    }

    [data-insight-key="statusTransactionsBars"] .insight-donut-layout {
      gap: 1rem;
      align-items: start;
    }

    [data-insight-key="statusTransactionsBars"] .insight-donut-shell {
      align-self: center;
    }

    [data-insight-key="statusTransactionsBars"] .insight-legend {
      gap: 0.85rem;
    }

    [data-insight-key="statusTransactionsBars"] .insight-legend-row {
      padding: 0.9rem 1rem;
      border-radius: 18px;
      background: linear-gradient(180deg, rgba(255,252,248,0.96) 0%, rgba(247,239,232,0.96) 100%);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.74);
    }

    [data-insight-key="statusTransactionsBars"] .insight-legend-copy strong {
      font-size: 0.92rem;
    }

    [data-insight-key="statusTransactionsBars"] .insight-legend-copy span {
      font-size: 0.79rem;
      font-weight: 700;
    }

    [data-insight-key="statusTransactionsBars"] .insight-donut-core strong {
      font-size: 1rem;
    }

    svg {
      overflow: visible;
    }

    svg text {
      font-family: var(--font-ui);
      fill: #655951;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    svg line,
    svg path,
    svg rect,
    svg circle {
      transition: fill 180ms ease, stroke 180ms ease, opacity 180ms ease, transform 180ms ease;
    }

    svg line {
      stroke: var(--chart-grid);
    }

    svg rect:hover,
    svg circle:hover,
    svg path:hover {
      filter: brightness(1.04) saturate(1.08);
    }

    #monthlyRevenueTrendChart,
    #salesByDayChart,
    #branchPerformancePie {
      min-height: 300px;
    }

    body[data-dashboard-page="insights"] .insights-kpi-extra {
      display: none;
    }

    body[data-dashboard-page="insights"] #topProductsRevenueBars {
      max-height: none;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection,
    body[data-dashboard-page="insights"] #salesPerformanceDetail,
    body[data-dashboard-page="insights"] #customerInsightsSection,
    body[data-dashboard-page="insights"] #productPerformanceSection,
    body[data-dashboard-page="insights"] #customerInsightsDetail,
    body[data-dashboard-page="insights"] #productPerformanceDetail {
      align-items: stretch;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection .viz-panel,
    body[data-dashboard-page="insights"] #salesPerformanceDetail .viz-panel,
    body[data-dashboard-page="insights"] #customerInsightsSection .viz-panel,
    body[data-dashboard-page="insights"] #productPerformanceSection .viz-panel,
    body[data-dashboard-page="insights"] #customerInsightsDetail .viz-panel,
    body[data-dashboard-page="insights"] #productPerformanceDetail .viz-panel {
      min-height: 0;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection .viz-panel,
    body[data-dashboard-page="insights"] #salesPerformanceDetail .viz-panel {
      overflow: auto;
      overscroll-behavior: contain;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection #monthlyRevenueTrendChart,
    body[data-dashboard-page="insights"] #salesPerformanceDetail #monthlyRevenueTrendChart {
      min-width: 640px;
      min-height: 320px;
      max-width: none;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection #salesByDayChart,
    body[data-dashboard-page="insights"] #salesPerformanceDetail #salesByDayChart {
      min-width: 540px;
      min-height: 300px;
      max-width: none;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection #branchPerformancePie,
    body[data-dashboard-page="insights"] #salesPerformanceDetail #branchPerformancePie {
      min-width: 280px;
      min-height: 260px;
      max-width: none;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection .sales-performance-branch,
    body[data-dashboard-page="insights"] #salesPerformanceDetail .sales-performance-branch {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 0.75rem;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection .sales-performance-branch #branchPerformancePie,
    body[data-dashboard-page="insights"] #salesPerformanceDetail .sales-performance-branch #branchPerformancePie {
      flex: 0 0 auto;
      min-width: 320px;
      min-height: 320px;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection .sales-performance-branch .city-legend,
    body[data-dashboard-page="insights"] #salesPerformanceDetail .sales-performance-branch .city-legend {
      flex: 1 1 auto;
      min-height: 160px;
      max-height: none;
      overflow: auto;
      padding-right: 0.2rem;
    }

    body[data-dashboard-page="insights"] #salesPerformanceSection .sales-performance-branch,
    body[data-dashboard-page="insights"] #salesPerformanceDetail .sales-performance-branch,
    body[data-dashboard-page="insights"] #customerInsightsSection .customer-insights-payment,
    body[data-dashboard-page="insights"] #customerInsightsDetail .customer-insights-payment,
    body[data-dashboard-page="insights"] #productPerformanceSection .product-performance-status,
    body[data-dashboard-page="insights"] #productPerformanceDetail .product-performance-status {
      min-height: 100%;
    }

    .city-legend {
      gap: 0.55rem;
    }

    .city-legend > div {
      padding: 0.6rem 0.75rem;
      border: 1px solid rgba(196, 174, 160, 0.45);
      background: rgba(255, 251, 246, 0.88);
    }

    .insight-recommendation-section,
    .insight-board-panel,
    .insight-recommendation-card {
      background: var(--surface-strong);
    }

    .insight-board-head {
      margin-bottom: 0.9rem;
      padding-bottom: 0.75rem;
      border-bottom-color: rgba(196, 174, 160, 0.56);
    }

    .insight-recommendation-card {
      padding: 1rem 1.05rem;
    }

    .insight-recommendation-card h3 {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 650;
      letter-spacing: -0.01em;
      color: var(--text-main);
    }

    .insight-detail-item p {
      font-size: 0.9rem;
      line-height: 1.55;
      color: var(--text-main);
    }

    .btn-outline-secondary,
    .btn-primary,
    .btn-success,
    .btn-danger,
    .btn-muted {
      box-shadow: 0 10px 20px rgba(90, 70, 57, 0.1);
    }

    .grid-input,
    .grid-select,
    .form-control,
    .form-select,
    .page-size-select {
      min-height: 42px;
      font-size: 0.9rem;
    }

    .badge {
      min-height: 30px;
      padding-inline: 0.8rem;
      border-radius: var(--radius-pill);
      border-color: rgba(196, 174, 160, 0.54);
      background: rgba(255, 251, 246, 0.94);
      color: var(--text-main);
    }

    .dashboard-insights-close,
    .card-zoom-exit {
      min-height: 44px;
    }

    .dashboard-insights-dialog {
      grid-template-rows: auto minmax(0, 1fr);
      background:
        radial-gradient(circle at top right, rgba(242, 191, 98, 0.16), transparent 26%),
        radial-gradient(circle at bottom left, rgba(217, 229, 221, 0.42), transparent 24%),
        linear-gradient(180deg, rgba(255,251,247,0.99) 0%, rgba(245,236,227,0.98) 100%);
    }

    .dashboard-insights-modal-head {
      align-items: flex-start;
    }

    .dashboard-insights-title-wrap p {
      max-width: 78ch;
    }

    .dashboard-insights-modal-body > .insight-recommendation-section {
      display: flex;
      min-height: 0;
      flex-direction: column;
      padding: 1.15rem;
      border-radius: 24px;
      box-shadow: 0 18px 38px rgba(90, 70, 57, 0.1);
    }

    .dashboard-insights-modal-body > .insight-recommendation-section .insight-recommendation-head {
      margin-bottom: 0.9rem;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid rgba(196, 174, 160, 0.32);
    }

    .dashboard-insights-modal-body > .insight-recommendation-section .insight-recommendation-grid {
      min-height: 0;
      align-content: start;
    }

    .dashboard-insights-modal-body > .insight-recommendation-section .insight-recommendation-card {
      border-radius: 20px;
      background: linear-gradient(180deg, rgba(255,252,248,0.98) 0%, rgba(247,239,232,0.98) 100%);
    }

    .dashboard-insights-modal-body > .insight-recommendation-section .insight-detail-item {
      background: rgba(255,255,255,0.72);
    }

    .dashboard-insights-context:empty {
      display: none;
    }

    .dashboard-insights-dialog.is-fullscreen {
      width: min(1680px, calc(100vw - 20px));
      max-width: none;
      height: min(calc(100dvh - 20px), calc(100vh - 20px));
      max-height: min(calc(100dvh - 20px), calc(100vh - 20px));
      border-radius: 30px;
      padding: 1.15rem 1.15rem 1rem;
    }

    .dashboard-insights-dialog.is-fullscreen .dashboard-insights-modal-body {
      min-height: 0;
      overflow-y: auto;
      padding-right: 0.35rem;
      gap: 1rem;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .dashboard-insights-dialog.is-fullscreen .dashboard-insights-modal-head {
      padding-bottom: 1rem;
    }

    .dashboard-insights-dialog.is-fullscreen .dashboard-insights-title-wrap h2 {
      font-size: clamp(1.4rem, 2vw, 2rem);
    }

    .dashboard-insights-dialog.is-fullscreen .insight-recommendation-grid {
      align-content: start;
    }

    .dashboard-insights-dialog.is-fullscreen .insight-recommendation-card {
      padding: 1.1rem;
    }

    @media (max-width: 767px) {
      .dashboard-insights-dialog {
        padding: 0.95rem;
        border-radius: 24px;
      }

      .dashboard-insights-dialog.is-fullscreen {
        width: calc(100vw - 12px);
        height: calc(100dvh - 12px);
        max-height: calc(100dvh - 12px);
        border-radius: 22px;
        padding: 0.85rem;
      }

      .dashboard-insights-modal-head {
        gap: 0.85rem;
        padding-bottom: 0.85rem;
      }

      .dashboard-insights-modal-body,
      .dashboard-insights-dialog.is-fullscreen .dashboard-insights-modal-body {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    body.sidebar-collapsed .sidebar {
      padding-inline: 0.75rem;
    }

    body.sidebar-collapsed .sidebar-header {
      justify-content: center;
      padding-inline: 0;
    }

    body.sidebar-collapsed .sidebar-logo {
      height: 44px;
      width: 44px;
    }

    body.sidebar-collapsed .sidebar-nav {
      justify-items: center;
    }

    body.sidebar-collapsed .nav-link {
      width: 56px;
      min-width: 56px;
      min-height: 56px;
      justify-content: center;
      padding: 0;
      gap: 0;
      border-radius: 18px;
    }

    body.sidebar-collapsed .nav-icon {
      height: 42px;
      width: 42px;
      margin: 0;
    }
  `;

  const VIEWPORT_STYLE_ID = "dashboard-viewport-fixes";
  const VIEWPORT_STYLE_TEXT = `
    html, body {
      height: 100%;
    }

    body {
      min-height: 100dvh;
    }

    .layout,
    .content-shell,
    .app-shell,
    .coffee-main-grid,
    .dashboard-content,
    .editor-grid,
    .viz-panel,
    .table-wrap {
      min-width: 0;
    }

    .dashboard-content,
    .insight-board-scroll,
    .table-wrap,
    .card-zoom-content,
    .dashboard-insights-modal-body {
      scrollbar-gutter: stable both-edges;
    }

    @media (min-width: 1024px) {
      .layout {
        overflow: hidden;
      }

      .sidebar {
        width: 240px;
      }

      .sidebar-nav {
        overflow: hidden;
      }

      .dashboard-home {
        height: 100%;
        grid-template-columns: minmax(0, 1fr);
        overflow: hidden;
      }

      .filter-rail {
        max-height: calc(100% - 1.25rem);
      }

      body[data-dashboard-page="dashboard"] #dashboardChartsArea {
        grid-template-rows: minmax(0, 220px) minmax(0, 1fr);
      }

      body[data-dashboard-page="insights"] #dashboardChartsArea {
        grid-template-rows: minmax(0, 220px) minmax(0, 1fr) minmax(0, 320px);
      }

      body[data-dashboard-page="insights"] #salesPerformanceSection,
      body[data-dashboard-page="insights"] #salesPerformanceDetail,
      body[data-dashboard-page="insights"] #productPerformanceSection,
      body[data-dashboard-page="insights"] #productPerformanceDetail {
        grid-template-columns: minmax(0, 1.65fr) minmax(300px, 0.95fr);
        grid-template-rows: minmax(0, 1fr) minmax(0, 0.9fr);
      }

      body[data-dashboard-page="insights"] #customerInsightsSection,
      body[data-dashboard-page="insights"] #customerInsightsDetail {
        grid-template-columns: minmax(320px, 1.05fr) minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr) minmax(0, 0.9fr);
      }

      body[data-dashboard-page="insights"] #dashboardChartsArea > .insight-recommendation-section {
        max-height: 100%;
      }

      #dashboardChartsArea > .kpi-strip,
      #dashboardChartsArea > #allChartsView,
      #dashboardChartsArea > .insight-recommendation-section,
      #dashboardChartsArea > .detail-chart-view,
      .insights-content {
        min-height: 0;
        max-height: 100%;
      }

      #dashboardChartsArea > .kpi-strip,
      #dashboardChartsArea > #allChartsView,
      #dashboardChartsArea > .insight-recommendation-section,
      #dashboardChartsArea > .detail-chart-view,
      .insights-content {
        overflow: auto;
      }

      #dashboardChartsArea > .insight-recommendation-section {
        display: flex;
        flex-direction: column;
      }

      #dashboardChartsArea > .insight-recommendation-section .insight-board {
        min-height: 0;
        flex: 1 1 auto;
      }

      #dashboardChartsArea > .insight-recommendation-section .insight-board-panel {
        display: flex;
        min-height: 0;
        flex-direction: column;
      }

      #dashboardChartsArea > .insight-recommendation-section .insight-board-column {
        min-height: 0;
        flex: 1 1 auto;
      }

      .viz-panel {
        min-height: 280px;
      }

      .editor-grid > .panel,
      main > .panel {
        min-height: 0;
      }

      .editor-grid > .panel:last-child,
      main > .panel {
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }

      .editor-grid > .panel:last-child .table-wrap,
      main > .panel .table-wrap {
        flex: 1 1 auto;
        min-height: 0;
        max-height: none;
      }

      .editor-grid > .panel:last-child .panel-head,
      .editor-grid > .panel:last-child .grid-toolbar,
      .editor-grid > .panel:last-child .table-pagination,
      main > .panel .panel-head,
      main > .panel .pivot-controls,
      main > .panel .pivot-kpi-strip,
      main > .panel .table-pagination {
        flex-shrink: 0;
      }
    }
  `;

  const bodyState = {
    sidebarBackdrop: null
  };

  function splitClasses(classes) {
    return classes.split(/\s+/).filter(Boolean);
  }

  function addClasses(node, classes) {
    if (!(node instanceof Element)) return;
    const next = splitClasses(classes);
    if (next.length) node.classList.add(...next);
  }

  function applySelector(root, selector, classes) {
    const nodes = [];
    if (root instanceof Element && root.matches(selector)) {
      nodes.push(root);
    }
    if (root.querySelectorAll) {
      nodes.push(...root.querySelectorAll(selector));
    }
    nodes.forEach((node) => addClasses(node, classes));
  }

  function replaceBootstrapIcons(root = document) {
    const nodes = [];
    if (root instanceof Element && root.matches("i.bi")) {
      nodes.push(root);
    }
    if (root.querySelectorAll) {
      nodes.push(...root.querySelectorAll("i.bi"));
    }
    nodes.forEach((iconNode) => {
      const iconKey = [...iconNode.classList].find((name) => name.startsWith("bi-"));
      if (!iconKey || !ICONS[iconKey]) return;
      iconNode.innerHTML = ICONS[iconKey];
      iconNode.classList.remove("bi");
      iconNode.className = "";
      addClasses(iconNode, "inline-flex h-4 w-4 items-center justify-center text-current");
      const svg = iconNode.querySelector("svg");
      if (svg) addClasses(svg, "h-4 w-4");
    });
  }

  function ensureControlIcons(root = document) {
    const scope = root instanceof Element || root === document ? root : document;
    const sidebarToggle = scope.querySelector ? scope.querySelector("#sidebarToggle") : document.getElementById("sidebarToggle");
    if (sidebarToggle && !sidebarToggle.querySelector("svg")) {
      sidebarToggle.innerHTML = ICONS["bi-list"];
      const svg = sidebarToggle.querySelector("svg");
      if (svg) addClasses(svg, "h-[19px] w-[19px]");
    }
  }

  function ensureViewportStyles() {
    if (document.getElementById(VIEWPORT_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = VIEWPORT_STYLE_ID;
    style.textContent = VIEWPORT_STYLE_TEXT;
    document.head.appendChild(style);
  }

  function ensureDesignStyles() {
    if (document.getElementById(DESIGN_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = DESIGN_STYLE_ID;
    style.textContent = DESIGN_STYLE_TEXT;
    document.head.appendChild(style);
  }

  function ensureFilterRailScrollWrappers(root = document) {
    const rails = root.querySelectorAll ? root.querySelectorAll(".filter-rail") : [];
    rails.forEach((rail) => {
      if (!(rail instanceof Element)) return;
      if (rail.querySelector(":scope > .filter-rail-scroll")) return;

      const wrapper = document.createElement("div");
      wrapper.className = "filter-rail-scroll";

      while (rail.firstChild) {
        wrapper.appendChild(rail.firstChild);
      }

      rail.appendChild(wrapper);
    });
  }

  function ensureSidebarBackdrop() {
    if (bodyState.sidebarBackdrop?.isConnected) return bodyState.sidebarBackdrop;
    let backdrop = document.getElementById("sidebarBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("button");
      backdrop.type = "button";
      backdrop.id = "sidebarBackdrop";
      backdrop.setAttribute("aria-label", "Close menu");
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", () => {
        document.body.classList.remove("sidebar-open");
        syncSidebarState();
      });
    }
    backdrop.className = "";
    addClasses(
      backdrop,
      "fixed inset-0 z-30 hidden border-0 bg-[rgba(63,57,53,0.35)] p-0 backdrop-blur-[1px] lg:hidden"
    );
    bodyState.sidebarBackdrop = backdrop;
    return backdrop;
  }

  function syncSidebarState() {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;
    const body = document.body;
    const toggle = document.getElementById("sidebarToggle");
    const isDesktop = window.innerWidth > 980;
    const isCollapsed = body.classList.contains("sidebar-collapsed");
    const isOpen = body.classList.contains("sidebar-open");
    const sidebarWidth = isDesktop ? (isCollapsed ? "84px" : "240px") : "240px";

    sidebar.style.width = sidebarWidth;

    sidebar.classList.remove("translate-x-0", "-translate-x-full", "w-[240px]", "w-[84px]", "lg:w-[240px]", "lg:w-[84px]");
    sidebar.classList.add(isCollapsed ? "lg:w-[84px]" : "lg:w-[240px]");
    if (isDesktop) {
      sidebar.classList.add("translate-x-0", "lg:translate-x-0");
      body.classList.remove("sidebar-open");
    } else {
      sidebar.classList.add(isOpen ? "translate-x-0" : "-translate-x-full");
      sidebar.classList.add("lg:translate-x-0");
    }

    const meta = sidebar.querySelector(".sidebar-meta");
    if (meta) meta.classList.toggle("hidden", isCollapsed);
    sidebar.querySelectorAll(".sidebar-eyebrow, .sidebar .nav-label").forEach((node) => {
      node.classList.toggle("opacity-0", isCollapsed);
      node.classList.toggle("pointer-events-none", isCollapsed);
      if (node.classList.contains("nav-label")) {
        node.classList.toggle("hidden", isCollapsed);
      }
    });
    const header = sidebar.querySelector(".sidebar-header");
    if (header) header.classList.toggle("justify-center", isCollapsed);
    sidebar.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("justify-center", isCollapsed);
      link.classList.toggle("px-0", isCollapsed);
      link.classList.toggle("px-2.5", !isCollapsed);
    });

    const backdrop = ensureSidebarBackdrop();
    backdrop.classList.toggle("hidden", isDesktop || !isOpen);

    if (toggle) {
      const toggleExpanded = isDesktop ? !isCollapsed : isOpen;
      toggle.setAttribute("aria-expanded", toggleExpanded ? "true" : "false");
    }
  }

  function syncVisibilityState(root = document) {
    const nodes = root.querySelectorAll ? root.querySelectorAll(".is-hidden-section") : [];
    nodes.forEach((node) => node.classList.add("hidden"));
    const revealed = root.querySelectorAll ? root.querySelectorAll(".detail-chart-view:not(.is-hidden-section), #allChartsView:not(.is-hidden-section)") : [];
    revealed.forEach((node) => node.classList.remove("hidden"));
  }

  function syncOverlayState() {
    const body = document.body;
    body.classList.toggle("overflow-hidden", body.classList.contains("dashboard-insights-open") || body.classList.contains("zoom-mode"));

    document.querySelectorAll(".dashboard-insights-modal").forEach((modal) => {
      const open = modal.classList.contains("is-open") && !modal.hasAttribute("hidden");
      modal.classList.toggle("opacity-100", open);
      modal.classList.toggle("pointer-events-auto", open);
      modal.classList.toggle("opacity-0", !open);
      modal.classList.toggle("pointer-events-none", !open);
    });

    document.querySelectorAll(".card-zoom-overlay").forEach((overlay) => {
      overlay.classList.toggle("hidden", !overlay.classList.contains("is-open"));
      overlay.classList.toggle("flex", overlay.classList.contains("is-open"));
    });
  }

  function syncPresentationMode() {
    const active = document.body.classList.contains("presentation-mode");
    document.querySelectorAll(".coffee-hero").forEach((node) => {
      node.classList.toggle("lg:min-h-[90px]", active);
      node.classList.toggle("lg:px-5", active);
      node.classList.toggle("lg:py-3", active);
    });
    document.querySelectorAll(".stat-card h2").forEach((node) => {
      node.classList.toggle("lg:text-[2rem]", active);
    });
    document.querySelectorAll(".chart-card-head h3").forEach((node) => {
      node.classList.toggle("lg:text-[1.05rem]", active);
    });
    document.querySelectorAll(".insight-recommendation-card").forEach((node) => {
      node.classList.toggle("lg:p-5", active);
    });
  }

  function syncDetailLayouts() {
    document.querySelectorAll(".card-zoom-content .zoom-clone").forEach((clone) => {
      const hasBranchChart = clone.querySelector("#branchPerformancePie");
      if (!hasBranchChart) return;
      addClasses(
        clone,
        "grid items-center gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]"
      );
      const head = clone.querySelector(".chart-card-head");
      const legend = clone.querySelector(".city-legend");
      const chart = clone.querySelector("#branchPerformancePie");
      if (head) addClasses(head, "lg:col-span-2");
      if (legend) addClasses(legend, "rounded-coffee border border-coffee-line/90 bg-white/70 p-4 lg:mt-0");
      if (chart) addClasses(chart, "mx-auto min-h-[520px] max-w-[620px]");
    });

    const dailySections = document.querySelectorAll("#singleChartDetail svg");
    dailySections.forEach((svg) => addClasses(svg, "min-h-[320px]"));
  }

  function syncLoadingState() {
    const shell = document.querySelector(".app-shell");
    if (!shell) return;
    addClasses(shell, "transition-opacity duration-200");
    shell.classList.toggle("opacity-0", document.body.classList.contains("is-loading"));
  }

  function applyDocument(root = document) {
    ensureDesignStyles();
    ensureViewportStyles();
    ensureFilterRailScrollWrappers(document);
    ensureControlIcons(root);
    replaceBootstrapIcons(root);
    CLASS_MAP.forEach(([selector, classes]) => applySelector(root, selector, classes));
    syncSidebarState();
    syncVisibilityState(document);
    syncOverlayState();
    syncPresentationMode();
    syncDetailLayouts();
    syncLoadingState();
  }

  let scheduled = false;
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      applyDocument(document);
    });
  }

  window.DashboardUI = {
    apply: applyDocument,
    scheduleApply
  };

  document.addEventListener("DOMContentLoaded", () => {
    applyDocument(document);
    const observer = new MutationObserver(() => {
      scheduleApply();
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "hidden"]
    });
    window.addEventListener("resize", scheduleApply);
  });
})();
