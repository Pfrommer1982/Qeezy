export default {
  nav: {
    dashboard: 'Dashboard',
    login: 'Log in',
    skipToContent: 'Skip to main content',
    main: 'Main navigation',
    mobile: 'Mobile navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    menu: 'Menu',
  },
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your calculations and quotes',
    stats: {
      heading: 'Statistics',
      openQuotes: 'Open quotes',
      activeProjects: 'Active projects',
      thisMonth: 'This month',
      comingSoon: 'Coming soon',
    },
    empty: {
      title: 'No projects yet',
      description:
        'Once you add projects, they will appear here. This feature is coming soon.',
    },
  },
  login: {
    title: 'Log in',
    placeholderNotice: 'Visual placeholder — authentication follows in Sprint 2.',
    email: 'Email address',
    emailPlaceholder: 'Enter your email address',
    password: 'Password',
    passwordPlaceholder: '••••••••',
    submit: 'Coming soon',
    toDashboard: 'Go to dashboard',
  },
  errors: {
    notFound: {
      title: 'Page not found',
      description: 'The page you are looking for does not exist or has been moved.',
    },
    generic: {
      title: 'Something went wrong',
      description: 'Please try again or return to the dashboard.',
    },
    '404': {
      title: 'Page not found',
      description: 'The page you are looking for does not exist or has been moved.',
    },
    '500': {
      title: 'Server error',
      description: 'An unexpected error occurred. Please try again later.',
    },
    goHome: 'Go to dashboard',
  },
  common: {
    loading: 'Loading…',
  },
} as const
