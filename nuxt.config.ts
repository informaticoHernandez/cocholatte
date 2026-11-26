// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/supabase',
  ],

  supabase: {
    redirect: false,
    url: process.env.SUPABASE_URL || 'https://placeholder-project.supabase.co',
    key: process.env.SUPABASE_KEY || 'placeholder-anon-key',
  },

  css: [
    '~/assets/css/main.css'
  ],

  app: {
    head: {
      htmlAttrs: {
        lang: 'es-CL',
      },
      title: 'Cocholatte Repostero — Repostería Artesanal con Amor',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Deliciosas tortas, cupcakes, galletas y postres artesanales en Cocholatte Repostero. Haz tu pedido directo por WhatsApp.' },
        { name: 'theme-color', content: '#F274AB' },
        { property: 'og:site_name', content: 'Cocholatte Repostero' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Cocholatte Repostero — Repostería Artesanal' },
        { property: 'og:description', content: 'Catálogo de repostería artesanal con amor. Tortas, brownies, cupcakes y más.' },
        { property: 'og:locale', content: 'es_CL' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..700;1,400..700&family=Poppins:wght@300;400;500;600;700&display=swap' }
      ]
    }
  },

  typescript: {
    strict: true,
    typeCheck: false // typecheck runs via script vue-tsc
  },

  experimental: {
    appManifest: false,
    externalVue: false,
  },

  alias: {
    '#app-manifest': 'unenv/runtime/mock/empty',
  },

  nitro: {
    preset: 'vercel',
    externals: {
      inline: [
        'vue-bundle-renderer',
        '@vue/shared'
      ]
    }
  }
})
