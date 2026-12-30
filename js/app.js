(() => {
  const cache = { data: null };
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const escapeHtml = (value = '') => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const safeHref = (value = '') => {
    const valueString = String(value).trim();
    if (/^https?:\/\//i.test(valueString) || valueString.startsWith('/') || valueString.startsWith('./') || valueString.startsWith('assets/')) return valueString;
    return '';
  };

  const normalizeData = (data) => ({
    categories: Array.isArray(data?.categories) ? data.categories.filter(Boolean) : [],
    sites: Array.isArray(data?.sites) ? data.sites.filter(Boolean) : [],
    dataMissing: false,
  });

  const loadData = async () => {
    if (cache.data) return cache.data;
    if (window.location.protocol === 'file:' && window.MBOTE_SITES_DATA) {
      cache.data = normalizeData(window.MBOTE_SITES_DATA);
      window.dispatchEvent(new CustomEvent('mbote:data-ready', { detail: cache.data }));
      return cache.data;
    }
    try {
      const response = await fetch('data/sites.json', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      cache.data = normalizeData(await response.json());
    } catch (error) {
      if (window.MBOTE_SITES_DATA) {
        cache.data = normalizeData(window.MBOTE_SITES_DATA);
      } else {
        console.warn('Mboté Congo: data/sites.json indisponible.', error);
        cache.data = { categories: [], sites: [], dataMissing: true };
      }
    }
    window.dispatchEvent(new CustomEvent('mbote:data-ready', { detail: cache.data }));
    return cache.data;
  };

  const budgetLabel = (site = {}) => {
    const level = String(site.niveau || '').trim();
    if (!level) return MboteI18n.translate('notProvided');
    if (level.toLowerCase() === 'gratuit') return MboteI18n.translate('free');
    return level;
  };

  const categoryIcon = (category = '') => {
    const key = String(category).toLowerCase();
    if (key.includes('nature') || key.includes('parc') || key.includes('forêt')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V5m0 6c-3.8 0-6.5-1.7-7.6-5.1C8.3 5.7 11 7.4 12 11Zm0 2c3.8 0 6.5-1.7 7.6-5.1C15.7 8.7 13 10.4 12 14Z"/><path d="M5 20h14"/></svg>';
    }
    if (key.includes('sort') || key.includes('restaurant') || key.includes('nuit')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M6 8h12M8 4h8M7 16h10M9 20h6"/><circle cx="12" cy="12" r="8"/></svg>';
    }
    if (key.includes('march') || key.includes('shopping') || key.includes('commerce')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16l-1 10H5L4 10Zm3 0a5 5 0 0 1 10 0M8 14h.01M12 14h.01M16 14h.01"/></svg>';
    }
    if (key.includes('famille') || key.includes('zoo') || key.includes('enfant')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3.5 20c.6-3.2 2.1-5 4.5-5s3.9 1.8 4.5 5M13 20c.4-2.3 1.7-3.7 3.6-3.7 1.9 0 3.1 1.4 3.9 3.7"/></svg>';
    }
    if (key.includes('patrimoine') || key.includes('culture') || key.includes('histoire') || key.includes('monument')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-6 9 6M5 10v9m4-9v9m6-9v9m4-9v9M3 21h18M2 10h20"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-12A7 7 0 0 0 5 9c0 5.9 7 12 7 12Z"/><path d="M12 12.5c-2.5-1.1-3.6-2.8-3.8-4.5 2.1.3 3.5 1.4 3.8 3.3 1-2.1 2.2-3.1 4-3.6-.2 2.1-1.4 3.8-4 4.8Z"/></svg>';
  };

  const placeholderMarkup = (label = 'Mboté Congo', category = '') => `
    <div class="media-placeholder" role="img" aria-label="${escapeHtml(label)}">
      <span class="placeholder-icon">${categoryIcon(category)}</span>
      <span class="placeholder-word">Mbote</span>
    </div>`;

  const mediaMarkup = (site = {}, extraClass = '') => {
    const photo = safeHref(site.photo);
    if (!photo) return `<div class="card-media ${extraClass}">${placeholderMarkup(site.nom, site.categorie)}</div>`;
    const alt = `${site.nom || 'Lieu touristique au Congo'}${site.photo_is_illustration ? ' — image d’illustration' : ''}`;
    const illustrationLabel = site.photo_is_illustration ? '<span class="media-illustration-label">Image d’illustration</span>' : '';
    return `<div class="card-media ${extraClass}"><img src="${escapeHtml(photo)}" width="960" height="640" loading="lazy" decoding="async" alt="${escapeHtml(alt)}" />${illustrationLabel}</div>`;
  };

  const cardMarkup = (site = {}, index = 0) => {
    const id = encodeURIComponent(site.id || '');
    const type = site.type || MboteI18n.translate('validateData');
    const description = site.description || MboteI18n.translate('validateData');
    return `
      <a class="site-card reveal" style="--reveal-delay:${Math.min(index * 70, 350)}ms" href="site.html?id=${id}">
        ${mediaMarkup(site)}
        <div class="site-card-body">
          <div class="card-kicker"><span>${escapeHtml(type)}</span><span class="card-arrow" aria-hidden="true">↗</span></div>
          <h3>${escapeHtml(site.nom || MboteI18n.translate('validateData'))}</h3>
          <p>${escapeHtml(description)}</p>
          <div class="card-meta">${site.ville ? `<span class="badge badge-city">${escapeHtml(site.ville)}</span>` : ''}<span class="badge badge-budget">${escapeHtml(budgetLabel(site))}</span><span class="card-link">${MboteI18n.translate('readMore')} <span aria-hidden="true">→</span></span></div>
        </div>
      </a>`;
  };

  const emptyMarkup = (title = MboteI18n.translate('pendingDataTitle'), text = MboteI18n.translate('pendingDataText'), compact = false) => `
    <div class="empty-state ${compact ? 'empty-state--compact' : ''}">
      <span class="empty-mark" aria-hidden="true">✦</span>
      <div><p class="eyebrow">${MboteI18n.translate('dataEmptyEyebrow')}</p><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></div>
    </div>`;

  const categoryMap = (data) => new Map(data.categories.map((category) => [category.id, category.nom]));

  const categoryName = (categoryId, data) => categoryMap(data).get(categoryId) || categoryId || MboteI18n.translate('validateData');

  const initLocale = () => {
    document.documentElement.lang = MboteI18n.getLocale();
    $$('[data-lang-choice]').forEach((button) => button.addEventListener('click', () => MboteI18n.setLocale(button.dataset.langChoice)));
    MboteI18n.setLocale(MboteI18n.getLocale());
  };

  const initHeader = () => {
    const header = $('.site-header');
    const toggle = $('.menu-toggle');
    const panel = $('.mobile-panel');
    const overlay = $('.menu-overlay');
    let lastFocused = null;
    const setMenu = (open) => {
      if (!toggle || !panel) return;
      if (open) lastFocused = document.activeElement;
      toggle.classList.toggle('is-open', open);
      panel.classList.toggle('is-open', open);
      overlay?.classList.toggle('is-visible', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? MboteI18n.translate('menuClose') : MboteI18n.translate('menuOpen'));
      document.body.classList.toggle('menu-is-open', open);
      if (!open && lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && panel?.classList.contains('is-open')) setMenu(false);
    });
    toggle?.addEventListener('click', () => setMenu(!panel.classList.contains('is-open')));
    overlay?.addEventListener('click', () => setMenu(false));
    $$('.mobile-panel a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    const hasHero = Boolean(document.querySelector('.hero'));
    const updateHeader = () => header?.classList.toggle('is-scrolled', !hasHero || window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', () => { if (window.innerWidth > 840) setMenu(false); });
  };

  const initNavigation = () => {
    const current = location.pathname.split('/').pop() || 'index.html';
    $$('[data-nav]').forEach((link) => {
      const target = link.getAttribute('href')?.split('?')[0] || '';
      const active = (current === '' && target === 'index.html') || target === current || (current === 'index.html' && target === './');
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
    });
  };

  const initBackTop = () => {
    const button = $('.back-top');
    if (!button) return;
    window.addEventListener('scroll', () => button.classList.toggle('is-visible', window.scrollY > 520), { passive: true });
    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  const initReveal = () => {
    const reveal = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      reveal.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px' });
    reveal.forEach((element) => observer.observe(element));
  };

  const showToast = (message) => {
    let toast = $('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };

  const initScrollProgress = () => {
    let progress = $('.scroll-progress');
    if (!progress) {
      progress = document.createElement('div');
      progress.className = 'scroll-progress';
      progress.setAttribute('aria-hidden', 'true');
      document.body.prepend(progress);
    }
    let ticking = false;
    const update = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
        progress.style.setProperty('--scroll-ratio', ratio);
        ticking = false;
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  };

  const initRipples = () => {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('.button');
      if (!button || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      button.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 600);
    });
  };

  const initCardTilt = () => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.addEventListener('pointermove', (event) => {
      const card = event.target.closest('.site-card, .category-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--tilt-x', `${(x * 2.8).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(-y * 2.8).toFixed(2)}deg`);
    });
    document.addEventListener('pointerout', (event) => {
      const card = event.target.closest('.site-card, .category-card');
      if (!card || card.contains(event.relatedTarget)) return;
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  };

  const initHeroPointer = () => {
    const hero = $('.hero');
    if (!hero || !window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width * 100).toFixed(1)}%`);
      hero.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height * 100).toFixed(1)}%`);
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--pointer-x', '50%');
      hero.style.setProperty('--pointer-y', '50%');
    });
  };

  const initParallax = () => {
    const hero = $('.detail-hero');
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let ticking = false;
    const update = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const shift = Math.max(-18, Math.min(18, (window.innerHeight / 2 - (rect.top + rect.height / 2)) * -.035));
        hero.style.setProperty('--parallax-y', `${shift.toFixed(1)}px`);
        ticking = false;
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
  };

  const initPageTransitions = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link || link.target === '_blank' || link.hasAttribute('download') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.hash || url.pathname === location.pathname && url.search === location.search) return;
      event.preventDefault();
      document.body.classList.add('is-leaving');
      window.setTimeout(() => { location.href = url.href; }, 220);
    });
  };

  const initYear = () => $$('.current-year').forEach((element) => { element.textContent = new Date().getFullYear(); });

  const initPage = () => {
    initLocale();
    initHeader();
    initNavigation();
    initBackTop();
    initScrollProgress();
    initRipples();
    initCardTilt();
    initHeroPointer();
    initParallax();
    initPageTransitions();
    initYear();
    initReveal();
    document.body.classList.add('page-ready');
  };

  document.addEventListener('DOMContentLoaded', initPage);

  window.MboteApp = {
    $, $$, escapeHtml, loadData, budgetLabel, categoryIcon, placeholderMarkup,
    mediaMarkup, cardMarkup, emptyMarkup, categoryName, categoryMap, safeHref,
    showToast, initReveal, initParallax,
  };
})();
