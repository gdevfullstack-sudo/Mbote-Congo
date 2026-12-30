(() => {
  const STORAGE_KEY = 'congo_stay_reservations_v1';

  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const formatFCFA = (amount) => `${new Intl.NumberFormat('fr-FR').format(Number(amount) || 0)} FCFA`;

  const loadData = async () => {
    if (window.location.protocol === 'file:' && window.CONGO_STAY_DATA) {
      return window.CONGO_STAY_DATA;
    }
    try {
      const response = await fetch('data/stays.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (window.CONGO_STAY_DATA) return window.CONGO_STAY_DATA;
      console.warn('Congo Stay: impossible de charger data/stays.json', error);
      return { cities: [], types: [], stays: [] };
    }
  };

  const getReservations = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveReservations = (list) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {}
  };

  const addReservation = (record) => {
    const list = getReservations();
    list.unshift(record);
    saveReservations(list);
    updateResNavCount();
    return record;
  };

  const removeReservation = (ref) => {
    const next = getReservations().filter((item) => item.ref !== ref);
    saveReservations(next);
    updateResNavCount();
    return next;
  };

  const updateResNavCount = () => {
    const count = getReservations().length;
    document.querySelectorAll('[data-res-count]').forEach((el) => {
      el.textContent = count > 0 ? ` (${count})` : '';
    });
  };

  const brandMarkSvg = (cls = '') => `
    <svg class="${cls}" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 23V12a9 9 0 0 1 18 0v11" />
      <path d="M3 23h22" />
      <path d="M10 23v-6a4 4 0 0 1 8 0v6" />
    </svg>`;

  const graphicMarkup = (stay) => `
    <div class="cs-graphic ${stay.accentHue === 'ocean' ? 'cs-graphic--ocean' : ''}" role="img" aria-label="${escapeHtml(stay.nom)} — ${escapeHtml(stay.villeLabel)}">
      ${brandMarkSvg('cs-graphic-mark')}
      <div>
        <div class="cs-graphic-title">${escapeHtml(stay.nom)}</div>
        <div class="cs-graphic-sub">${escapeHtml(stay.typeLabel)} · ${escapeHtml(stay.villeLabel)}</div>
      </div>
    </div>`;

  const handleImageError = (img, stayName, stayType, stayCity, hue) => {
    const parent = img.parentElement;
    if (!parent) return;
    parent.innerHTML = graphicMarkup({
      nom: stayName,
      typeLabel: stayType,
      villeLabel: stayCity,
      accentHue: hue || '',
    });
  };

  const mediaMarkup = (stay, isHero = false) => {
    if (!stay.image || stay.useGraphicCard) {
      return graphicMarkup(stay);
    }
    const safeName = escapeHtml(stay.nom);
    const safeType = escapeHtml(stay.typeLabel);
    const safeCity = escapeHtml(stay.villeLabel);
    return `<img src="${escapeHtml(stay.image)}" alt="${safeName} à ${safeCity}" referrerpolicy="no-referrer" loading="${isHero ? 'eager' : 'lazy'}" decoding="async" data-fallback-name="${safeName}" data-fallback-type="${safeType}" data-fallback-city="${safeCity}" data-fallback-hue="${escapeHtml(stay.accentHue || '')}">`;
  };

  const bindImageFallbacks = (root = document) => {
    root.querySelectorAll('img[data-fallback-name]').forEach((img) => {
      if (img.dataset.fallbackBound) return;
      img.dataset.fallbackBound = '1';
      img.addEventListener('error', () => {
        handleImageError(
          img,
          img.dataset.fallbackName,
          img.dataset.fallbackType,
          img.dataset.fallbackCity,
          img.dataset.fallbackHue
        );
      }, { once: true });
    });
  };

  const stayCardMarkup = (stay) => `
    <a class="cs-card" href="logement.html?id=${encodeURIComponent(stay.id)}">
      <div class="cs-card-media">${mediaMarkup(stay)}</div>
      <div class="cs-card-body">
        <div class="cs-meta">
          <span>${escapeHtml(stay.typeLabel)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(stay.standing)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(stay.villeLabel)}</span>
        </div>
        <h3>${escapeHtml(stay.nom)}</h3>
        <p class="cs-card-desc">${escapeHtml(stay.resume)}</p>
        <div class="cs-card-foot">
          <div class="cs-price tabular">Dès ${formatFCFA(stay.prixNuit)} <span>/ nuit</span></div>
          <span class="cs-link-arrow">Voir →</span>
        </div>
      </div>
    </a>`;

  const initChrome = () => {
    document.querySelectorAll('.cs-year').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
    updateResNavCount();

    const menuBtn = document.getElementById('cs-menu-toggle');
    const drawer = document.getElementById('cs-mobile-drawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  };

  window.CongoStay = {
    escapeHtml,
    formatFCFA,
    loadData,
    getReservations,
    addReservation,
    removeReservation,
    updateResNavCount,
    brandMarkSvg,
    mediaMarkup,
    bindImageFallbacks,
    stayCardMarkup,
  };

  document.addEventListener('DOMContentLoaded', initChrome);
})();
