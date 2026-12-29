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
      pendingDataTitle: 'Les adresses arrivent bientôt',
      pendingDataText: 'Le fichier de lieux source n’a pas encore été ajouté. Les pages sont prêtes à accueillir les données officielles.',
      backHome: 'Retour à l’accueil',
      copied: 'Lien copié',
      indicativeHours: 'Horaires indicatifs',
      addressToConfirm: 'Adresse à confirmer',
      practicalValidation: '[À VALIDER]',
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
      validateData: 'Donnée à valider',
      facebook: 'Facebook',
      instagram: 'Instagram',
      whatsapp: 'WhatsApp',
      socialPlaceholder: 'Lien à renseigner',
      dataEmptyEyebrow: 'Source en attente',
      dataEmptyTitle: 'Les lieux officiels prendront bientôt place ici.',
      dataEmptyText: 'Ajoute le fichier `sites.json` fourni par BISO TECH pour faire apparaître les cartes, les filtres et les fiches.',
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
      pendingDataTitle: 'Places are coming soon',
      pendingDataText: 'The source places file has not been added yet. The pages are ready for the official data.',
      backHome: 'Back home',
      copied: 'Link copied',
      indicativeHours: 'Indicative hours',
      addressToConfirm: 'Address to confirm',
      practicalValidation: '[TO VALIDATE]',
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
      validateData: 'Data to validate',
      facebook: 'Facebook',
      instagram: 'Instagram',
      whatsapp: 'WhatsApp',
      socialPlaceholder: 'Link to add',
      dataEmptyEyebrow: 'Source pending',
      dataEmptyTitle: 'Official places will appear here soon.',
      dataEmptyText: 'Add the `sites.json` file provided by BISO TECH to populate cards, filters and detail pages.',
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
