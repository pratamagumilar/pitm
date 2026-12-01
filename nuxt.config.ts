export default defineNuxtConfig({
  modules: ['nuxt-auth-utils'],
  css: ['@fontsource-variable/plus-jakarta-sans', '~/assets/main.css'],
  typescript: { strict: true },
  devtools: { enabled: false },
  runtimeConfig: {
    session: { maxAge: 8 * 60 * 60 },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      titleTemplate: '%s · PITM',
      meta: [{ name: 'robots', content: 'noindex, nofollow' }],
    },
  },
})
