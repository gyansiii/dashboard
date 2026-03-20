(function initDashboardInsightsModal() {
  const modal = document.getElementById("dashboardInsightsModal");
  const dialog = modal?.querySelector(".dashboard-insights-dialog");
  const closeButton = document.getElementById("dashboardInsightsClose");
  const modalTitle = document.getElementById("dashboardInsightsModalTitle");
  const modalIntro = document.getElementById("dashboardInsightsModalIntro");
  const contextBadges = document.getElementById("dashboardInsightsContextBadges");
  const insightsSectionTitle = document.getElementById("dashboardInsightsSectionTitle");
  const insightsSectionIntro = document.getElementById("dashboardInsightsSectionIntro");
  const recommendationsSectionTitle = document.getElementById("dashboardRecommendationsSectionTitle");
  const recommendationsSectionIntro = document.getElementById("dashboardRecommendationsSectionIntro");
  const insightsGrid = document.getElementById("dashboardInsightsGrid");
  const recommendationsGrid = document.getElementById("dashboardRecommendationsGrid");

  if (
    !modal ||
    !dialog ||
    !closeButton ||
    !modalTitle ||
    !modalIntro ||
    !contextBadges ||
    !insightsSectionTitle ||
    !insightsSectionIntro ||
    !recommendationsSectionTitle ||
    !recommendationsSectionIntro ||
    !insightsGrid ||
    !recommendationsGrid
  ) {
    return;
  }

  let lastTrigger = null;

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function renderCards(container, title, items) {
    if (!Array.isArray(items) || !items.length) {
      container.innerHTML = `
        <article class="insight-recommendation-card panel-blue card border-0 shadow-sm">
          <h3>${escapeHtml(title)}</h3>
          <div class="insight-detail-list">
            <div class="insight-detail-item">
              <span class="insight-detail-label">Status</span>
              <p>No qualifying data is available for the current state.</p>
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

  function renderCardCollection(container, records, emptyTitle) {
    if (!Array.isArray(records) || !records.length) {
      renderCards(container, emptyTitle, []);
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

  function formatScopeLabel(value) {
    if (value === "range") return "date range";
    if (value === "year") return "year";
    if (value === "month") return "month";
    if (value === "allYears") return "all years";
    if (value === "monthAllYears") return "month";
    return value || "dashboard";
  }

  function resolveSubjectKey(trigger) {
    if (trigger?.dataset?.insightKey) {
      return trigger.dataset.insightKey;
    }
    const nested = trigger?.querySelector?.("[data-insight-key]");
    if (nested?.dataset?.insightKey) {
      return nested.dataset.insightKey;
    }
    return "";
  }

  function renderPayload(payload) {
    const badgeList = Array.isArray(payload?.contextBadges) ? payload.contextBadges.filter(Boolean) : [];
    const badgeSummary = badgeList.join(" | ");
    const scopeLabel = formatScopeLabel(payload?.timeframeView);
    const hasCollectionCards = Array.isArray(payload?.insightCards) || Array.isArray(payload?.recommendationCards);
    modalTitle.textContent = `${payload?.title || "Dashboard"} Insight & Reco`;
    modalIntro.textContent = badgeSummary
      ? `${payload?.summary || ""} Current context: ${badgeSummary}.`
      : payload?.summary || "Live dashboard insights.";
    contextBadges.innerHTML = badgeList
      .map((badge) => `<span class="dashboard-insights-badge">${escapeHtml(badge)}</span>`)
      .join("");
    insightsSectionTitle.textContent = `${payload?.title || "Dashboard"} Insights`;
    insightsSectionIntro.textContent = `Key ${scopeLabel} observations for the current dashboard state.`;
    recommendationsSectionTitle.textContent = `${payload?.title || "Dashboard"} Recommendations`;
    recommendationsSectionIntro.textContent = `Suggested next moves for the current ${scopeLabel} view.`;

    if (hasCollectionCards) {
      renderCardCollection(insightsGrid, payload?.insightCards || [], `${payload?.title || "Dashboard"} Insights`);
      renderCardCollection(
        recommendationsGrid,
        payload?.recommendationCards || [],
        `${payload?.title || "Dashboard"} Recommendations`
      );
      return;
    }

    renderCards(insightsGrid, `${scopeLabel.charAt(0).toUpperCase() + scopeLabel.slice(1)} Insights`, payload?.insights || []);
    renderCards(
      recommendationsGrid,
      `${scopeLabel.charAt(0).toUpperCase() + scopeLabel.slice(1)} Recommendations`,
      payload?.recommendations || []
    );
  }

  function buildPayload(trigger) {
    const subjectKey = resolveSubjectKey(trigger);
    const collectionMode = trigger?.dataset?.collectionMode || "";
    const groupName = trigger?.dataset?.groupName || "";
    if (typeof window.getDashboardInsightPayload !== "function") {
      return {
        title: trigger?.dataset?.modalLabel || "Dashboard",
        summary: "Insight engine is unavailable.",
        timeframeView: "active",
        contextBadges: [],
        insights: [{ label: "Status", text: "The dashboard could not generate insights for this view." }],
        recommendations: [{ label: "Action", text: "Reload the page and try again." }]
      };
    }

    return window.getDashboardInsightPayload({
      subjectKey,
      subjectLabel: trigger?.dataset?.modalLabel || "",
      collectionMode,
      groupName
    });
  }

  function openModal(trigger) {
    lastTrigger = trigger || null;
    dialog.classList.toggle("is-fullscreen", trigger?.dataset?.modalVariant === "fullscreen");
    renderPayload(buildPayload(trigger));
    modal.hidden = false;
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
    });
    document.body.classList.add("dashboard-insights-open");
    closeButton.focus();
  }

  function closeModal() {
    modal.classList.remove("is-open");
    document.body.classList.remove("dashboard-insights-open");
    window.setTimeout(() => {
      if (!modal.classList.contains("is-open")) {
        modal.hidden = true;
        dialog.classList.remove("is-fullscreen");
      }
    }, 180);
    if (lastTrigger instanceof HTMLElement && lastTrigger.isConnected) {
      lastTrigger.focus();
    }
  }

  function refreshModal() {
    if (!modal.classList.contains("is-open")) return;
    renderPayload(buildPayload(lastTrigger));
  }

  window.openDashboardInsightsModal = openModal;
  window.closeDashboardInsightsModal = closeModal;
  window.refreshDashboardInsightsModal = refreshModal;

  closeButton.addEventListener("click", () => {
    closeModal();
  });

  modal.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.dataset.dashboardModalClose === "true") {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
})();
