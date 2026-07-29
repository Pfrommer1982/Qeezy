export default {
  nav: {
    dashboard: 'Dashboard',
    login: 'Inloggen',
    skipToContent: 'Naar hoofdinhoud',
    main: 'Hoofdnavigatie',
    mobile: 'Mobiele navigatie',
    openMenu: 'Menu openen',
    closeMenu: 'Menu sluiten',
    menu: 'Menu',
  },
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overzicht van je calculaties en offertes',
    stats: {
      heading: 'Statistieken',
      openQuotes: 'Openstaande offertes',
      activeProjects: 'Lopende projecten',
      thisMonth: 'Deze maand',
      comingSoon: 'Binnenkort beschikbaar',
    },
    empty: {
      title: 'Nog geen projecten',
      description:
        'Zodra je projecten toevoegt, verschijnen ze hier. Deze functie wordt binnenkort beschikbaar.',
    },
  },
  login: {
    title: 'Inloggen',
    placeholderNotice: 'Visuele placeholder — authenticatie volgt in Sprint 2.',
    email: 'E-mailadres',
    emailPlaceholder: 'Vul je e-mailadres in',
    password: 'Wachtwoord',
    passwordPlaceholder: '••••••••',
    submit: 'Binnenkort beschikbaar',
    toDashboard: 'Naar dashboard',
  },
  errors: {
    notFound: {
      title: 'Pagina niet gevonden',
      description: 'De pagina die je zoekt bestaat niet of is verplaatst.',
    },
    generic: {
      title: 'Er is iets misgegaan',
      description: 'Probeer het opnieuw of ga terug naar het dashboard.',
    },
    '404': {
      title: 'Pagina niet gevonden',
      description: 'De pagina die je zoekt bestaat niet of is verplaatst.',
    },
    '500': {
      title: 'Serverfout',
      description: 'Er is een onverwachte fout opgetreden. Probeer het later opnieuw.',
    },
    goHome: 'Naar dashboard',
  },
  common: {
    loading: 'Laden…',
  },
} as const
