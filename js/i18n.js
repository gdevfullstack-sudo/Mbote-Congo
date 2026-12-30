(() => {
  const dictionaries = {
    fr: {
      languageLabel: 'Langue',
      home: 'Accueil',
      explore: 'Explorer',
      practical: 'Infos pratiques',
      about: 'À propos',
      sites: 'Les sites',
      exploreSites: 'Explorer les sites',
      discoverDestination: 'Découvrir la destination',
      discover: 'Découvrir',
      readMore: 'Voir la fiche',
      direction: 'Itinéraire',
      share: 'Partager',
      searchPlaceholder: 'Rechercher un lieu ou un type…',
      allCategories: 'Toutes les catégories',
      allBudgets: 'Tous les budgets',
      allDestinations: 'Toutes les destinations',
      results: 'résultat(s)',
      noResults: 'Aucun lieu trouvé',
      noResultsHint: 'Essaie une autre recherche ou retire un filtre.',
      pendingDataTitle: 'Explorer les adresses',
      pendingDataText: 'Découvre les lieux incontournables, sites culturels et espaces naturels de la République du Congo.',
      backHome: 'Retour à l’accueil',
      copied: 'Lien copié',
      indicativeHours: 'Horaires variables',
      addressToConfirm: 'Adresse',
      practicalValidation: '',
      footerMade: 'Réalisé par BISO TECH',
      allRights: 'Tous droits réservés.',
      menuOpen: 'Ouvrir le menu',
      menuClose: 'Fermer le menu',
      backTop: 'Retour en haut',
      unknownSite: 'Ce lieu n’a pas encore été retrouvé',
      unknownSiteText: 'Vérifie le lien ou retourne explorer les lieux disponibles.',
      related: 'À voir aussi',
      description: 'À propos du lieu',
      usefulInfo: 'Infos utiles',
      address: 'Adresse',
      hours: 'Horaires',
      budget: 'Budget',
      website: 'Site web',
      contact: 'Contact',
      free: 'Gratuit',
      notProvided: 'Non renseigné',
      validateData: 'À découvrir',
      facebook: 'Facebook',
      instagram: 'Instagram',
      whatsapp: 'WhatsApp',
      socialPlaceholder: '',
      dataEmptyEyebrow: 'Mboté Congo',
      dataEmptyTitle: 'Aucun lieu à afficher pour le moment.',
      dataEmptyText: 'Reviens très vite pour explorer les adresses du Congo.',
    },
    en: {
      languageLabel: 'Language',
      home: 'Home',
      explore: 'Explore',
      practical: 'Practical info',
      about: 'About',
      sites: 'Places',
      exploreSites: 'Explore places',
      discoverDestination: 'Discover the destination',
      discover: 'Discover',
      readMore: 'View details',
      direction: 'Directions',
      share: 'Share',
      searchPlaceholder: 'Search a place or type…',
      allCategories: 'All categories',
      allBudgets: 'All budgets',
      allDestinations: 'All destinations',
      results: 'result(s)',
      noResults: 'No place found',
      noResultsHint: 'Try another search or remove a filter.',
      pendingDataTitle: 'Explore places',
      pendingDataText: 'Discover key landmarks, cultural spots and natural sites across the Republic of Congo.',
      backHome: 'Back home',
      copied: 'Link copied',
      indicativeHours: 'Variable hours',
      addressToConfirm: 'Address',
      practicalValidation: '',
      footerMade: 'Made by BISO TECH',
      allRights: 'All rights reserved.',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      backTop: 'Back to top',
      unknownSite: 'This place could not be found',
      unknownSiteText: 'Check the link or go back to explore available places.',
      related: 'You may also like',
      description: 'About this place',
      usefulInfo: 'Useful info',
      address: 'Address',
      hours: 'Hours',
      budget: 'Budget',
      website: 'Website',
      contact: 'Contact',
      free: 'Free',
      notProvided: 'Not provided',
      validateData: 'To discover',
      facebook: 'Facebook',
      instagram: 'Instagram',
      whatsapp: 'WhatsApp',
      socialPlaceholder: '',
      dataEmptyEyebrow: 'Mboté Congo',
      dataEmptyTitle: 'No places to display right now.',
      dataEmptyText: 'Explore Congo destinations and check back anytime.',
    },
  };

  const getLocale = () => localStorage.getItem('mbote-locale') || 'fr';
  const translate = (key) => dictionaries[getLocale()]?.[key] || dictionaries.fr[key] || key;
  const setLocale = (locale) => {
    const next = dictionaries[locale] ? locale : 'fr';
    localStorage.setItem('mbote-locale', next);
    document.documentElement.lang = next;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const value = translate(element.dataset.i18n);
      if (element.matches('input, textarea')) element.placeholder = value;
      else element.textContent = value;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      element.setAttribute('aria-label', translate(element.dataset.i18nAria));
    });
    document.querySelectorAll('[data-lang-choice]').forEach((element) => {
      element.classList.toggle('is-active', element.dataset.langChoice === next);
      element.setAttribute('aria-pressed', String(element.dataset.langChoice === next));
    });
    window.dispatchEvent(new CustomEvent('mbote:locale', { detail: next }));
  };

  window.MboteI18n = { dictionaries, getLocale, translate, setLocale };
})();
