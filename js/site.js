(() => {
  const updateMeta = (site) => {
    if (!site) return;
    document.title = `${site.nom} — Mbote Brazza`;
    const description = site.description || `${site.nom}, ${site.type || 'lieu'} à découvrir à Brazzaville.`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  };

  const valueOrDefault = (value) => value || MboteI18n.translate('notProvided');

  const buildMapHref = (site) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.nom || ''} ${site.adresse || ''}`.trim())}`;

  const renderUnknown = () => {
    const main = MboteApp.$('#site-detail');
    if (!main) return;
    main.innerHTML = `<div class="container"><div class="empty-state" style="margin-top:80px"><span class="empty-mark" aria-hidden="true">?</span><div><p class="eyebrow">Mbote Brazza</p><h1>${MboteI18n.translate('unknownSite')}</h1><p>${MboteI18n.translate('unknownSiteText')}</p><a class="button button--primary" style="margin-top:18px" href="sites.html">${MboteI18n.translate('backHome')} <span aria-hidden="true">↗</span></a></div></div></div>`;
  };

  const renderDetail = (site, data) => {
    const main = MboteApp.$('#site-detail');
    if (!main) return;
    const related = data.sites.filter((item) => item.id !== site.id && item.categorie === site.categorie).slice(0, 3);
    const website = MboteApp.safeHref(site.site_web);
    const contact = site.contact ? `<div class="fact"><span class="fact-icon" aria-hidden="true">◌</span><div><dt>${MboteI18n.translate('contact')}</dt><dd>${MboteApp.escapeHtml(site.contact)}</dd></div></div>` : '';
    const provisional = `${site.horaires_provisoires ? `<span class="notice">${MboteI18n.translate('indicativeHours')}</span>` : ''}${site.adresse_provisoire ? `<span class="notice">${MboteI18n.translate('addressToConfirm')}</span>` : ''}`;
    main.innerHTML = `<div class="container"><div class="breadcrumb"><a href="index.html">${MboteI18n.translate('home')}</a><span>/</span><a href="sites.html">${MboteI18n.translate('sites')}</a><span>/</span><span>${MboteApp.escapeHtml(site.nom || '')}</span></div><article><div class="detail-hero">${MboteApp.mediaMarkup(site, 'detail-media')}<div class="detail-hero-content"><p class="eyebrow">${MboteApp.escapeHtml(site.type || MboteI18n.translate('validateData'))}</p><h1>${MboteApp.escapeHtml(site.nom || MboteI18n.translate('validateData'))}</h1><span class="badge badge-budget">${MboteApp.escapeHtml(MboteApp.budgetLabel(site))}</span></div></div><div class="detail-columns"><div class="detail-copy"><p class="eyebrow">${MboteI18n.translate('description')}</p><h2>${MboteApp.escapeHtml(site.nom || '')}</h2><p>${MboteApp.escapeHtml(valueOrDefault(site.description))}</p><div class="detail-actions"><a class="button button--primary" href="${buildMapHref(site)}" target="_blank" rel="noopener">${MboteI18n.translate('direction')} <span aria-hidden="true">↗</span></a><button id="share-site" class="button button--outline" type="button">${MboteI18n.translate('share')} <span aria-hidden="true">↗</span></button></div></div><aside class="facts-card"><h2>${MboteI18n.translate('usefulInfo')}</h2><dl class="facts-list"><div class="fact"><span class="fact-icon" aria-hidden="true">⌖</span><div><dt>${MboteI18n.translate('address')}</dt><dd>${MboteApp.escapeHtml(valueOrDefault(site.adresse))}</dd></div></div><div class="fact"><span class="fact-icon" aria-hidden="true">◷</span><div><dt>${MboteI18n.translate('hours')}</dt><dd>${MboteApp.escapeHtml(valueOrDefault(site.horaires))}</dd></div></div><div class="fact"><span class="fact-icon" aria-hidden="true">◈</span><div><dt>${MboteI18n.translate('budget')}</dt><dd>${MboteApp.escapeHtml(valueOrDefault(site.budget || MboteApp.budgetLabel(site)))}</dd></div></div>${website ? `<div class="fact"><span class="fact-icon" aria-hidden="true">↗</span><div><dt>${MboteI18n.translate('website')}</dt><dd><a class="text-link" href="${MboteApp.escapeHtml(website)}" target="_blank" rel="noopener">${MboteI18n.translate('website')}</a></dd></div></div>` : ''}${contact}</dl>${provisional}</aside></div></article></div><section class="section related-section"><div class="container"><div class="section-heading"><div><p class="eyebrow">${MboteI18n.translate('discover')}</p><h2>${MboteI18n.translate('related')}</h2></div></div><div class="site-grid">${related.length ? related.map((item, index) => MboteApp.cardMarkup(item, index)).join('') : MboteApp.emptyMarkup()}</div></div></section>`;
    document.querySelector('#share-site')?.addEventListener('click', async () => {
      const shareData = { title: site.nom, text: site.description || site.nom, url: location.href };
      try {
        if (navigator.share) await navigator.share(shareData);
        else throw new Error('share unavailable');
      } catch (error) {
        if (error?.name === 'AbortError') return;
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(location.href);
          else {
            const helper = document.createElement('textarea');
            helper.value = location.href; helper.setAttribute('readonly', ''); helper.style.position = 'fixed'; helper.style.opacity = '0';
            document.body.appendChild(helper); helper.select(); document.execCommand('copy'); helper.remove();
          }
          MboteApp.showToast(MboteI18n.translate('copied'));
        } catch { MboteApp.showToast(location.href); }
      }
    });
    const schema = { '@context': 'https://schema.org', '@type': 'TouristAttraction', name: site.nom, description: site.description || '', address: site.adresse ? { '@type': 'PostalAddress', streetAddress: site.adresse, addressLocality: 'Brazzaville', addressCountry: 'CG' } : undefined, url: location.href, image: MboteApp.safeHref(site.photo) || undefined };
    const jsonLd = document.createElement('script'); jsonLd.type = 'application/ld+json'; jsonLd.textContent = JSON.stringify(schema); document.head.appendChild(jsonLd);
    MboteApp.initReveal();
    MboteApp.initParallax();
  };

  const init = async () => {
    const data = await MboteApp.loadData();
    const id = new URLSearchParams(location.search).get('id');
    const site = data.sites.find((item) => item.id === id);
    if (!site) { renderUnknown(); return; }
    updateMeta(site); renderDetail(site, data);
  };
  document.addEventListener('DOMContentLoaded', init);
})();
