(() => {
  const state = { data: null, query: '', category: '', budget: '', city: '' };
  const cityKey = (value = '') => String(value).trim().toLocaleLowerCase('fr-FR');
  const availableCities = () => [...new Set(state.data.sites.map((site) => String(site.ville || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr-FR'));

  const syncUrl = () => {
    const params = new URLSearchParams();
    if (state.city) params.set('ville', state.city);
    if (state.category) params.set('cat', state.category);
    if (state.query) params.set('q', state.query);
    if (state.budget) params.set('budget', state.budget);
    history.replaceState({}, '', `sites.html${params.toString() ? `?${params}` : ''}`);
  };

  const getFilteredSites = () => {
    const query = state.query.toLocaleLowerCase('fr-FR');
    return state.data.sites.filter((site) => {
      const searchable = `${site.nom || ''} ${site.type || ''} ${site.ville || ''} ${site.departement || ''} ${site.region || ''}`.toLocaleLowerCase('fr-FR');
      const matchesQuery = !query || searchable.includes(query);
      const matchesCity = !state.city || cityKey(site.ville) === cityKey(state.city);
      const matchesCategory = !state.category || site.categorie === state.category;
      const matchesBudget = !state.budget || (state.budget === 'Gratuit' ? String(site.niveau).toLowerCase() === 'gratuit' : site.niveau === state.budget);
      return matchesQuery && matchesCity && matchesCategory && matchesBudget;
    });
  };

  const renderFilters = () => {
    const categoryContainer = MboteApp.$('#category-filters');
    const cityContainer = MboteApp.$('#city-filters');
    if (!categoryContainer) return;
    const categories = [{ id: '', nom: MboteI18n.translate('allCategories') }, ...state.data.categories];
    categoryContainer.innerHTML = categories.map((category) => `<button class="filter-chip ${state.category === category.id ? 'is-active' : ''}" type="button" data-category="${MboteApp.escapeHtml(category.id)}">${MboteApp.escapeHtml(category.nom)}</button>`).join('');
    MboteApp.$('#budget-filters').innerHTML = ['', 'Gratuit', '$', '$$', '$$$'].map((budget) => `<button class="filter-chip ${state.budget === budget ? 'is-active' : ''}" type="button" data-budget="${MboteApp.escapeHtml(budget)}">${budget || MboteI18n.translate('allBudgets')}</button>`).join('');
    if (cityContainer) {
      const cities = availableCities();
      cityContainer.closest('.filter-group')?.toggleAttribute('hidden', cities.length === 0);
      cityContainer.innerHTML = ['', ...cities].map((city) => `<button class="filter-chip ${cityKey(state.city) === cityKey(city) ? 'is-active' : ''}" type="button" data-city="${MboteApp.escapeHtml(city)}">${MboteApp.escapeHtml(city || MboteI18n.translate('allDestinations'))}</button>`).join('');
    }
    MboteApp.$$('.filter-chip', categoryContainer).forEach((button) => button.addEventListener('click', () => { state.category = button.dataset.category; syncUrl(); renderFilters(); renderResults(); }));
    MboteApp.$$('.filter-chip', MboteApp.$('#budget-filters')).forEach((button) => button.addEventListener('click', () => { state.budget = button.dataset.budget; syncUrl(); renderFilters(); renderResults(); }));
    MboteApp.$$('[data-city]', cityContainer).forEach((button) => button.addEventListener('click', () => { state.city = button.dataset.city; syncUrl(); renderFilters(); renderResults(); }));
  };

  const renderResults = () => {
    const results = getFilteredSites();
    const grid = MboteApp.$('#sites-grid');
    const count = MboteApp.$('#results-count');
    if (count) count.innerHTML = `<strong>${results.length}</strong> ${MboteI18n.translate('results')}`;
    if (!grid) return;
    const nextMarkup = results.length ? results.map((site, index) => MboteApp.cardMarkup(site, index)).join('') : MboteApp.emptyMarkup(MboteI18n.translate('noResults'), MboteI18n.translate('noResultsHint'));
    clearTimeout(grid._filterTimer); grid.classList.add('is-filtering');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    grid._filterTimer = window.setTimeout(() => { grid.innerHTML = nextMarkup; MboteApp.initReveal(); requestAnimationFrame(() => grid.classList.remove('is-filtering')); }, reduceMotion ? 0 : 150);
  };

  const init = async () => {
    const params = new URLSearchParams(location.search);
    state.city = params.get('ville') || ''; state.category = params.get('cat') || ''; state.query = params.get('q') || ''; state.budget = params.get('budget') || '';
    const input = MboteApp.$('#site-search');
    if (input) { input.value = state.query; input.addEventListener('input', (event) => { state.query = event.target.value.trim(); syncUrl(); renderResults(); }); }
    state.data = await MboteApp.loadData();
    if (state.city && !availableCities().some((city) => cityKey(city) === cityKey(state.city))) state.city = '';
    renderFilters(); renderResults();
    window.addEventListener('mbote:locale', () => { if (input) input.placeholder = MboteI18n.translate('searchPlaceholder'); renderFilters(); renderResults(); });
  };
  document.addEventListener('DOMContentLoaded', init);
})();
