(function initDashboardInsightsModal() {
  const modal = document.getElementById("dashboardInsightsModal");
  const closeButton = document.getElementById("dashboardInsightsClose");
  const modalTitle = document.getElementById("dashboardInsightsModalTitle");
  const modalIntro = document.getElementById("dashboardInsightsModalIntro");
  const insightsSectionTitle = document.getElementById("dashboardInsightsSectionTitle");
  const insightsSectionIntro = document.getElementById("dashboardInsightsSectionIntro");
  const recommendationsSectionTitle = document.getElementById("dashboardRecommendationsSectionTitle");
  const recommendationsSectionIntro = document.getElementById("dashboardRecommendationsSectionIntro");
  const insightsGrid = document.getElementById("dashboardInsightsGrid");
  const recommendationsGrid = document.getElementById("dashboardRecommendationsGrid");

  if (
    !modal ||
    !closeButton ||
    !modalTitle ||
    !modalIntro ||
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

  function formatScopeLabel(value) {
    if (value === "range") return "date range";
    if (value === "year") return "year";
    if (value === "month") return "month";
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
    const badgeSummary = (payload?.contextBadges || []).join(" | ");
    const scopeLabel = formatScopeLabel(payload?.timeframeView);
    modalTitle.textContent = `${payload?.title || "Dashboard"} Insights and Recommendations`;
    modalIntro.textContent = badgeSummary
      ? `${payload?.summary || ""} Current context: ${badgeSummary}.`
      : payload?.summary || "Live dashboard insights.";
    insightsSectionTitle.textContent = `${payload?.title || "Dashboard"} Insights`;
    insightsSectionIntro.textContent = `Active ${scopeLabel} observations for the current state.`;
    recommendationsSectionTitle.textContent = `${payload?.title || "Dashboard"} Recommendations`;
    recommendationsSectionIntro.textContent = `Suggested next moves for the current ${scopeLabel} view.`;

    renderCards(
      insightsGrid,
      `${scopeLabel.charAt(0).toUpperCase() + scopeLabel.slice(1)} Insights`,
      payload?.insights || []
    );
    renderCards(
      recommendationsGrid,
      `${scopeLabel.charAt(0).toUpperCase() + scopeLabel.slice(1)} Recommendations`,
      payload?.recommendations || []
    );
  }

  function buildPayload(trigger) {
    const subjectKey = resolveSubjectKey(trigger);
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
      subjectLabel: trigger?.dataset?.modalLabel || ""
    });
  }

  function openModal(trigger) {
    lastTrigger = trigger || null;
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
