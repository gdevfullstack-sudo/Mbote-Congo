(() => {
  const featuredIds = ['basilique-sainte-anne', 'memorial-brazza', 'rapides-du-congo', 'marche-total', 'zoolandia', 'lesio-louna'];
  const CAROUSEL_INTERVAL_MS = 3400;
  const destinations = [
    { id: 'brazzaville', name: 'Brazzaville', kicker: 'La capitale au bord du Congo', visual: 'assets/places/brazzaville.webp' },
    { id: 'pointe-noire', name: 'Pointe-Noire', kicker: 'Escapade littorale et horizons atlantiques', visual: 'assets/places/pointe-noire-downtown.webp' },
    { id: 'oyo', name: 'Oyo', kicker: 'Une escale entre l’Alima et les terres du Congo', visual: 'assets/places/oyo-alima.webp' },
    { id: 'ouesso', name: 'Ouesso', kicker: 'Une porte vers les grands espaces du nord', visual: 'assets/places/ouesso.webp' },
  ];

  const renderCategories = (data) => {
    const container = MboteApp.$('#categories-grid');
    if (!container) return;
    if (!data.categories.length) { container.innerHTML = MboteApp.emptyMarkup(); return; }
    container.innerHTML = data.categories.slice(0, 7).map((category, index) => `
      <a class="category-card reveal" style="--reveal-delay:${Math.min(index * 70, 350)}ms" href="sites.html?cat=${encodeURIComponent(category.id)}">
        <span class="category-icon">${MboteApp.categoryIcon(category.nom)}</span><h3>${MboteApp.escapeHtml(category.nom)}</h3>
      </a>`).join('');
  };

  const renderSites = (selector, sites, emptyTitle) => {
    const container = MboteApp.$(selector);
    if (!container) return;
    container.innerHTML = sites.length ? sites.map((site, index) => MboteApp.cardMarkup(site, index)).join('') : MboteApp.emptyMarkup(emptyTitle || undefined);
  };

  const renderDestinations = (data) => {
    const grid = MboteApp.$('#destinations-grid');
    if (!grid) return;
    grid.innerHTML = destinations.map((destination, index) => {
      const count = data.sites.filter((site) => String(site.ville || '').toLocaleLowerCase('fr-FR') === destination.id).length;
      return `<a class="destination-card reveal" style="--reveal-delay:${index * 70}ms" href="sites.html?ville=${destination.id}"><img src="${destination.visual}" width="1200" height="800" loading="lazy" alt="Photo de ${destination.name}, République du Congo"><span class="destination-card-overlay"></span><span class="destination-card-content"><span class="eyebrow">${count ? `${count} lieu(x) disponible(s)` : 'Contenu bientôt disponible'}</span><strong>${destination.name}</strong><span>${destination.kicker}</span></span></a>`;
    }).join('');
  };

  const initCarousel = (data) => {
    const root = MboteApp.$('.destination-carousel');
    const slides = MboteApp.$('#destination-slides');
    const dots = MboteApp.$('#destination-dots');
    const prev = MboteApp.$('#destination-prev');
    const next = MboteApp.$('#destination-next');
    if (!root || !slides || !dots || !prev || !next) return;
    const heroCopy = MboteApp.$('.hero-copy');
    let active = 0;
    let timer = null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ensureSlideImage = (index) => {
      const slide = slides.children[index];
      if (!slide || slide.dataset.loaded === 'true') return;
      slide.style.setProperty('--slide-image', `url("${destinations[index].visual}")`);
      slide.dataset.loaded = 'true';
    };
    const paint = () => {
      const destination = destinations[active];
      const count = data.sites.filter((site) => String(site.ville || '').toLocaleLowerCase('fr-FR') === destination.id).length;
      if (!slides.children.length) {
        slides.innerHTML = destinations.map((item, index) => `<div class="destination-slide ${index === active ? 'is-active' : ''}" data-image="${item.visual}" style="--slide-image:none" aria-hidden="${index !== active}"></div>`).join('');
      } else {
        [...slides.children].forEach((slide, index) => {
          const isActive = index === active;
          slide.classList.toggle('is-active', isActive);
          slide.setAttribute('aria-hidden', String(!isActive));
        });
      }
      ensureSlideImage(active);
      window.setTimeout(() => ensureSlideImage((active + 1) % destinations.length), 250);
      dots.innerHTML = destinations.map((item, index) => `<button class="carousel-dot ${index === active ? 'is-active' : ''}" type="button" role="tab" aria-selected="${index === active}" aria-label="Afficher ${item.name}" data-slide="${index}"></button>`).join('');
      const title = MboteApp.$('#hero-title');
      const lede = MboteApp.$('#hero-lede');
      const link = MboteApp.$('#hero-destination-link');
      const note = MboteApp.$('#hero-note');
      if (title) title.innerHTML = `Découvre <span>${MboteApp.escapeHtml(destination.name)}</span>.`;
      if (lede) lede.textContent = destination.kicker;
      if (link) link.href = `sites.html?ville=${destination.id}`;
      if (note) note.textContent = count ? `${count} lieu(x) disponible(s)` : 'Contenu bientôt disponible · données à confirmer';
      if (heroCopy) {
        heroCopy.classList.remove('hero-copy--changing');
        void heroCopy.offsetWidth;
        heroCopy.classList.add('hero-copy--changing');
      }
      dots.querySelectorAll('[data-slide]').forEach((button) => button.addEventListener('click', () => { active = Number(button.dataset.slide); paint(); restart(); }));
    };
    const stop = () => { if (timer) window.clearInterval(timer); timer = null; };
      const start = () => { if (reduceMotion) return; stop(); timer = window.setInterval(() => { active = (active + 1) % destinations.length; paint(); }, CAROUSEL_INTERVAL_MS); };
    const restart = () => start();
    prev.addEventListener('click', () => { active = (active - 1 + destinations.length) % destinations.length; paint(); restart(); });
    next.addEventListener('click', () => { active = (active + 1) % destinations.length; paint(); restart(); });
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', start); root.addEventListener('focusin', stop); root.addEventListener('focusout', (event) => { if (!root.contains(event.relatedTarget)) start(); });
    root.addEventListener('keydown', (event) => { if (event.key === 'ArrowRight') next.click(); if (event.key === 'ArrowLeft') prev.click(); });
    paint(); start();
  };

  const renderHome = async () => {
    const data = await MboteApp.loadData();
    renderDestinations(data); renderCategories(data);
    const featured = featuredIds.map((id) => data.sites.find((site) => site.id === id)).filter(Boolean);
    renderSites('#featured-grid', featured, MboteI18n.translate('pendingDataTitle'));
    const outing = data.sites.filter((site) => /sort|restaurant|bar|nuit|loisir/i.test(`${site.categorie || ''} ${site.type || ''}`)).slice(0, 3);
    renderSites('#outing-grid', outing, MboteI18n.translate('pendingDataTitle'));
    initCarousel(data); MboteApp.initReveal();
  };

  document.addEventListener('DOMContentLoaded', renderHome);
})();
