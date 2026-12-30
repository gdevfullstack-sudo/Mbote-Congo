(() => {
  const initHome = async () => {
    const data = await CongoStay.loadData();
    const params = new URLSearchParams(window.location.search);

    const state = {
      city: params.get('ville') || 'all',
      type: params.get('type') || 'all',
      search: params.get('q') || '',
      sort: 'recommended',
    };

    const grid = document.getElementById('cs-stays-grid');
    const countEl = document.getElementById('cs-results-count');
    const cityBar = document.getElementById('cs-city-filters');
    const typeBar = document.getElementById('cs-type-filters');
    const cityGrid = document.getElementById('cs-city-grid');
    const sortSelect = document.getElementById('cs-sort');
    const searchForm = document.getElementById('cs-search-form');
    const searchInput = document.getElementById('cs-search-q');
    const searchCity = document.getElementById('cs-search-city');
    const searchType = document.getElementById('cs-search-type');

    if (searchInput) searchInput.value = state.search;
    if (searchCity && state.city !== 'all') searchCity.value = state.city;
    if (searchType && state.type !== 'all') searchType.value = state.type;

    // Populate city filter chips
    if (cityBar) {
      const items = [{ id: 'all', nom: 'Toutes les villes' }, ...data.cities];
      cityBar.innerHTML = items.map((city) => `
        <button type="button" class="cs-seg-btn ${state.city === city.id ? 'is-active' : ''}" data-city="${CongoStay.escapeHtml(city.id)}">${CongoStay.escapeHtml(city.nom)}</button>
      `).join('');
      cityBar.querySelectorAll('[data-city]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.city = btn.dataset.city;
          if (searchCity) searchCity.value = state.city === 'all' ? '' : state.city;
          syncButtons();
          renderStays();
        });
      });
    }

    // Populate type filter chips
    if (typeBar) {
      const items = [{ id: 'all', nom: 'Tous les types' }, ...data.types];
      typeBar.innerHTML = items.map((type) => `
        <button type="button" class="cs-seg-btn ${state.type === type.id ? 'is-active' : ''}" data-type="${CongoStay.escapeHtml(type.id)}">${CongoStay.escapeHtml(type.nom)}</button>
      `).join('');
      typeBar.querySelectorAll('[data-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.type = btn.dataset.type;
          if (searchType) searchType.value = state.type === 'all' ? '' : state.type;
          syncButtons();
          renderStays();
        });
      });
    }

    // Render city showcase cards
    if (cityGrid) {
      cityGrid.innerHTML = data.cities.map((city) => {
        const count = data.stays.filter((s) => s.ville === city.id).length;
        return `
          <a class="cs-city-card" href="#catalogue" data-pick-city="${CongoStay.escapeHtml(city.id)}">
            <img src="${CongoStay.escapeHtml(city.image)}" alt="Hébergements à ${CongoStay.escapeHtml(city.nom)}" referrerpolicy="no-referrer" loading="lazy" decoding="async">
            <div>
              <h3>${CongoStay.escapeHtml(city.nom)}</h3>
              <p>${CongoStay.escapeHtml(city.subtitle)} · ${count} adresse${count > 1 ? 's' : ''}</p>
            </div>
          </a>`;
      }).join('');
      cityGrid.querySelectorAll('[data-pick-city]').forEach((card) => {
        card.addEventListener('click', () => {
          state.city = card.dataset.pickCity;
          if (searchCity) searchCity.value = state.city;
          syncButtons();
          renderStays();
        });
      });
    }

    const syncButtons = () => {
      if (cityBar) {
        cityBar.querySelectorAll('[data-city]').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.city === state.city);
        });
      }
      if (typeBar) {
        typeBar.querySelectorAll('[data-type]').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.type === state.type);
        });
      }
    };

    const getFiltered = () => {
      const q = state.search.trim().toLocaleLowerCase('fr-FR');
      const filtered = data.stays.filter((stay) => {
        if (state.city !== 'all' && stay.ville !== state.city) return false;
        if (state.type !== 'all' && stay.type !== state.type) return false;
        if (q) {
          const hay = `${stay.nom} ${stay.villeLabel} ${stay.typeLabel} ${stay.quartier} ${stay.resume}`.toLocaleLowerCase('fr-FR');
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (state.sort === 'price-asc') filtered.sort((a, b) => a.prixNuit - b.prixNuit);
      else if (state.sort === 'price-desc') filtered.sort((a, b) => b.prixNuit - a.prixNuit);
      else filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      return filtered;
    };

    const renderStays = () => {
      if (!grid) return;
      const list = getFiltered();
      if (countEl) {
        countEl.textContent = `${list.length} hébergement${list.length > 1 ? 's' : ''}`;
      }
      if (!list.length) {
        grid.innerHTML = `
          <div class="cs-empty" style="grid-column: 1 / -1">
            <h3>Aucun hébergement trouvé</h3>
            <p>Modifie la ville, le type de logement ou ta recherche pour afficher d’autres adresses.</p>
            <button type="button" class="cs-btn cs-btn--outline" id="cs-reset-filters">Afficher toutes les adresses</button>
          </div>`;
        const resetBtn = document.getElementById('cs-reset-filters');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            state.city = 'all';
            state.type = 'all';
            state.search = '';
            if (searchInput) searchInput.value = '';
            if (searchCity) searchCity.value = '';
            if (searchType) searchType.value = '';
            syncButtons();
            renderStays();
          });
        }
        return;
      }
      grid.innerHTML = list.map((stay) => CongoStay.stayCardMarkup(stay)).join('');
      CongoStay.bindImageFallbacks(grid);
    };

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        renderStays();
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        state.search = searchInput ? searchInput.value : '';
        state.city = (searchCity && searchCity.value) ? searchCity.value : 'all';
        state.type = (searchType && searchType.value) ? searchType.value : 'all';
        syncButtons();
        renderStays();
        const catalog = document.getElementById('catalogue');
        if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.search = searchInput.value;
        renderStays();
      });
    }

    renderStays();
    CongoStay.bindImageFallbacks(document);
  };

  document.addEventListener('DOMContentLoaded', initHome);
})();
