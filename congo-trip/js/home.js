(() => {
  const initHome = async () => {
    const data = await CongoTrip.loadData();
    const grid = document.getElementById('ct-agencies-grid');
    const filterBar = document.getElementById('ct-mode-filters');
    if (!grid) return;

    let currentMode = 'all';

    const renderAgencies = () => {
      const list = currentMode === 'all'
        ? data.companies
        : data.companies.filter((company) => company.mode === currentMode);

      grid.innerHTML = list.map((company) => `
        <article class="ct-agency-card">
          <div class="ct-agency-logo">
            <img src="${CongoTrip.escapeHtml(company.logo)}" alt="Logo ${CongoTrip.escapeHtml(company.nom)}" referrerpolicy="no-referrer" loading="lazy" decoding="async">
          </div>
          <div class="ct-meta">
            <span>${CongoTrip.escapeHtml(company.modeLabel)}</span>
            <span aria-hidden="true">·</span>
            <span>${CongoTrip.escapeHtml(company.duree)}</span>
          </div>
          <h3>${CongoTrip.escapeHtml(company.nom)}</h3>
          <p class="ct-agency-desc">${CongoTrip.escapeHtml(company.description)}</p>
          <p class="ct-agency-axes">${CongoTrip.escapeHtml(company.axes)}</p>
          <div class="ct-agency-foot">
            <div class="ct-price tabular">
              <span>À partir de</span>
              ${CongoTrip.formatFCFA(company.basePrice)}
            </div>
            <a class="ct-btn ct-btn--primary" href="reserver.html?mode=${encodeURIComponent(company.mode)}&compagnie=${encodeURIComponent(company.id)}">Réserver</a>
          </div>
        </article>`).join('');
    };

    if (filterBar) {
      filterBar.querySelectorAll('[data-mode-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentMode = btn.dataset.modeFilter;
          filterBar.querySelectorAll('[data-mode-filter]').forEach((b) => {
            b.classList.toggle('is-active', b === btn);
          });
          renderAgencies();
        });
      });
    }

    renderAgencies();
  };

  document.addEventListener('DOMContentLoaded', initHome);
})();
