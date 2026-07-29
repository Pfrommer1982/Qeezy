import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from './app/constants/locale'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: process.env.NODE_ENV === 'development' },

  modules: ['@nuxtjs/tailwindcss', '@nuxt/eslint', '@vite-pwa/nuxt', '@nuxtjs/i18n'],

  components: [
    { path: '~/components/ui', prefix: 'Ui' },
    { path: '~/features', pathPrefix: false },
  ],

  css: ['~/assets/css/main.css'],

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.ts',
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  i18n: {
    defaultLocale: DEFAULT_LANGUAGE,
    locales: SUPPORTED_LANGUAGES.map((code) => ({
      code,
      file: `${code}.ts`,
    })),
    langDir: 'locales',
    lazy: true,
    strategy: 'no_prefix',
    bundle: {
      optimizeTranslationDirective: false,
    },
    detectBrowserLanguage: false,
  },

  app: {
    head: {
      title: 'Qeezy',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Slimme calculaties en offertes voor vakbedrijven',
        },
      ],
      htmlAttrs: {
        lang: DEFAULT_LANGUAGE,
      },
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Qeezy',
      short_name: 'Qeezy',
      description: 'Slimme calculaties en offertes voor vakbedrijven',
      theme_color: '#2563eb',
      background_color: '#ffffff',
      display: 'standalone',
      lang: DEFAULT_LANGUAGE,
      start_url: '/',
    },
    workbox: {
      navigateFallback: null,
      globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
    },
    devOptions: {
      enabled: false,
    },
  },

  routeRules: {
    '/**': {
      headers: {
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
    },
  },
})
