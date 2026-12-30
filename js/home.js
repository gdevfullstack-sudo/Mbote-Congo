(() => {
  const featuredIds = ['basilique-sainte-anne', 'memorial-brazza', 'rapides-du-congo', 'marche-total', 'zoolandia', 'lesio-louna'];
  const CAROUSEL_INTERVAL_MS = 3200;
  const destinations = [
    { id: 'brazzaville', name: 'Brazzaville', kicker: 'La capitale au bord du Congo', visual: 'assets/places/brazzaville.webp', video: 'assets/hero-videos/brazzaville.mp4' },
    { id: 'pointe-noire', name: 'Pointe-Noire', kicker: 'Escapade littorale et horizons atlantiques', visual: 'assets/places/pointe-noire-downtown.webp', video: 'assets/hero-videos/pointe-noire.mp4' },
    { id: 'oyo', name: 'Oyo', kicker: 'Une escale entre l’Alima et les terres du Congo', visual: 'assets/places/oyo-alima.webp', video: 'assets/hero-videos/oyo.mp4' },
    { id: 'ouesso', name: 'Ouesso', kicker: 'Une porte vers les grands espaces du nord', visual: 'assets/places/ouesso.webp', video: 'assets/hero-videos/ouesso.mp4' },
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
      return `<a class="destination-card reveal" style="--reveal-delay:${index * 70}ms" href="sites.html?ville=${destination.id}"><img src="${destination.visual}" width="1200" height="800" loading="lazy" alt="Photo de ${destination.name}, République du Congo"><span class="destination-card-overlay"></span><span class="destination-card-content"><span class="eyebrow">${count ? `${count} lieu(x) à découvrir` : 'À découvrir'}</span><strong>${destination.name}</strong><span>${destination.kicker}</span></span></a>`;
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
    const ensureSlideVideo = (index) => {
      const slide = slides.children[index];
      if (!slide) return null;
      const video = slide.querySelector('video');
      if (!video) return null;
      if (!video.src && video.dataset.src) {
        video.src = video.dataset.src;
        video.load();
      }
      return video;
    };
    const paint = () => {
      const destination = destinations[active];
      const count = data.sites.filter((site) => String(site.ville || '').toLocaleLowerCase('fr-FR') === destination.id).length;
      if (!slides.children.length) {
        slides.innerHTML = destinations.map((item, index) => `
          <div class="destination-slide ${index === active ? 'is-active' : ''}" aria-hidden="${index !== active}">
            <video class="destination-slide-video" data-src="${item.video}" poster="${item.visual}" muted loop playsinline preload="${index === active ? 'auto' : 'none'}" aria-hidden="true"></video>
          </div>`).join('');
      } else {
        [...slides.children].forEach((slide, index) => {
          const isActive = index === active;
          slide.classList.toggle('is-active', isActive);
          slide.setAttribute('aria-hidden', String(!isActive));
        });
      }
      [...slides.children].forEach((slide, index) => {
        const video = slide.querySelector('video');
        if (!video) return;
        if (index === active && !reduceMotion) {
          ensureSlideVideo(index);
          try { video.currentTime = 0; } catch {}
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
        } else {
          video.pause();
        }
      });
      if (!reduceMotion) window.setTimeout(() => ensureSlideVideo((active + 1) % destinations.length), 350);
      dots.innerHTML = destinations.map((item, index) => `<button class="carousel-dot ${index === active ? 'is-active' : ''}" type="button" role="tab" aria-selected="${index === active}" aria-label="Afficher ${item.name}" data-slide="${index}"></button>`).join('');
      const title = MboteApp.$('#hero-title');
      const lede = MboteApp.$('#hero-lede');
      const link = MboteApp.$('#hero-destination-link');
      const note = MboteApp.$('#hero-note');
      if (title) title.innerHTML = `Découvre <span>${MboteApp.escapeHtml(destination.name)}</span>.`;
      if (lede) lede.textContent = destination.kicker;
      if (link) link.href = `sites.html?ville=${destination.id}`;
      if (note) note.textContent = count ? `${count} lieu(x) à découvrir` : 'République du Congo · Escapade';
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

  const partners = [
    {
      id: 'ocean-du-nord',
      name: 'Océan du Nord',
      group: 'bus',
      categoryLabel: 'Bus de voyage',
      area: 'Brazzaville · Pointe-Noire · Ouesso',
      logo: 'assets/partners/ocean-du-nord.png',
      href: 'congo-trip/reserver.html?mode=bus&compagnie=ocean-du-nord',
      linkLabel: 'Réserver sur CongoTrip ↗',
    },
    {
      id: 'nzoko',
      name: 'Nzoko Transport',
      group: 'bus',
      categoryLabel: 'Bus de voyage',
      area: 'Brazzaville · Dolisie · Pointe-Noire',
      logo: 'assets/partners/nzoko.webp',
      href: 'congo-trip/reserver.html?mode=bus&compagnie=nzoko',
      linkLabel: 'Réserver sur CongoTrip ↗',
    },
    {
      id: 'transbony',
      name: 'Transbony Voyages',
      group: 'bus',
      categoryLabel: 'Bus de voyage',
      area: 'Brazzaville · Nkayi · Pointe-Noire',
      logo: 'assets/partners/transbony.jpg',
      href: 'congo-trip/reserver.html?mode=bus&compagnie=transbony',
      linkLabel: 'Réserver sur CongoTrip ↗',
    },
    {
      id: 'ecair',
      name: 'ECAir',
      group: 'avion',
      categoryLabel: 'Compagnie aérienne',
      area: 'Equatorial Congo Airlines',
      logo: 'assets/partners/ecair.png',
      href: 'congo-trip/reserver.html?mode=avion&compagnie=ecair',
      linkLabel: 'Réserver sur CongoTrip ↗',
    },
    {
      id: 'tac',
      name: 'TAC — Trans Air Congo',
      group: 'avion',
      categoryLabel: 'Compagnie aérienne',
      area: 'Vols domestiques & régionaux',
      logo: 'assets/partners/tac.jpg',
      href: 'congo-trip/reserver.html?mode=avion&compagnie=tac',
      linkLabel: 'Réserver sur CongoTrip ↗',
    },
    {
      id: 'canadian-airways-congo',
      name: 'Canadian Airways Congo',
      group: 'avion',
      categoryLabel: 'Compagnie aérienne',
      area: 'Liaisons intérieures au Congo',
      logo: 'assets/partners/canadian-airways-congo.png',
      href: 'congo-trip/reserver.html?mode=avion&compagnie=canadian-airways-congo',
      linkLabel: 'Réserver sur CongoTrip ↗',
    },
    {
      id: 'radisson-blu',
      name: 'Radisson Blu',
      group: 'logement',
      categoryLabel: 'Logement · Hôtel',
      area: 'M’Bamou Palace, Brazzaville',
      logo: 'assets/partners/radisson-blu.svg',
      href: 'congo-stay/logement.html?id=radisson-blu-brazzaville',
      linkLabel: 'Voir sur Congo Stay ↗',
    },
    {
      id: 'grand-hotel-kintele',
      name: 'Grand Hôtel de Kintélé',
      group: 'logement',
      categoryLabel: 'Logement · Hôtel',
      area: 'Complexe de Kintélé, Brazzaville',
      logo: 'assets/partners/grand-hotel-kintele.svg',
      href: 'congo-stay/logement.html?id=grand-hotel-kintele',
      linkLabel: 'Voir sur Congo Stay ↗',
    },
  ];

  const renderPartners = (filter = 'all') => {
    const bar = MboteApp.$('#partner-bar');
    if (!bar) return;
    const list = filter === 'all' ? partners : partners.filter((item) => item.group === filter);
    bar.innerHTML = list.map((partner) => {
      const inner = `
        <div class="partner-media">
          <img src="${MboteApp.escapeHtml(partner.logo)}" alt="Logo ${MboteApp.escapeHtml(partner.name)}" loading="lazy" decoding="async">
        </div>
        <div class="partner-body">
          <span class="partner-place">${MboteApp.escapeHtml(partner.categoryLabel)}</span>
          <h3>${MboteApp.escapeHtml(partner.name)}</h3>
          <p class="partner-route">${MboteApp.escapeHtml(partner.area)}</p>
          ${partner.href ? `<span class="partner-stay-link">${MboteApp.escapeHtml(partner.linkLabel || 'Découvrir ↗')}</span>` : ''}
        </div>`;
      if (partner.href) {
        return `<a class="partner-card partner-card--link" href="${MboteApp.escapeHtml(partner.href)}" data-partner-group="${MboteApp.escapeHtml(partner.group)}">${inner}</a>`;
      }
      return `<article class="partner-card" data-partner-group="${MboteApp.escapeHtml(partner.group)}">${inner}</article>`;
    }).join('');
  };

  const initPartnerFilters = () => {
    MboteApp.$$('[data-partner-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        MboteApp.$$('[data-partner-filter]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderPartners(btn.dataset.partnerFilter);
      });
    });
  };

  const renderHome = async () => {
    renderPartners('all');
    initPartnerFilters();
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
