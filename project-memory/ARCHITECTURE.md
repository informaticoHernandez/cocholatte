# Arquitectura — Cocholatte Repostero

## 1. Patrón Arquitectónico
Se utiliza una arquitectura modular basada en las convenciones modernas de Nuxt 4, evitando sobreingeniería, microservicios o backends adicionales innecesarios:

```
cocholatte app/
├── app/                  # Entrada Nuxt 4
├── assets/
│   └── css/main.css      # Tailwind & estilos de repostería boutique
├── components/
│   ├── base/             # BaseButton, BaseInput, Modal, Drawer, Toast, etc.
│   ├── public/           # Header, Hero, Catálogo, Detalle, Nosotros, Footer
│   └── admin/            # Header administrativo, Sidebar responsivo
├── composables/          # useProducts, useCategories, useSiteSettings, useSiteContent, useAdminAuth, useToast
├── layouts/              # default (público), admin, auth
├── middleware/           # admin-auth (protección estricta de rutas /admin)
├── pages/
│   ├── index.vue         # Landing & catálogo interactivo
│   ├── productos/
│   │   └── [slug].vue    # Ficha individual SEO & WhatsApp
│   └── admin/            # Panel administrativo, CRUDs, Login, Config
├── public/
│   ├── images/           # Logo oficial, favicon, assets demostrativos
│   └── favicon.svg
├── supabase/
│   ├── migrations/       # Esquema SQL versionado con RLS y Storage
│   └── seed.sql          # Datos iniciales opcionales
├── tests/                # Pruebas unitarias Vitest
├── types/                # Interfaces TypeScript estrictas
└── utils/                # Formateo CLP, WhatsApp Click-to-Chat, Slugs
```

## 2. Flujo de Datos
- **Público:** Nuxt SSR / Client consulta Supabase con anon key. Las políticas RLS restringen la lectura únicamente a registros con `is_active = true`.
- **Carrito de compras & WhatsApp:** El cliente agrega productos al carrito mediante el composable `useCart` (con estado compartido reactivo y sincronización segura con `localStorage` en cliente). Desde el drawer `CartDrawer.vue` se modifican cantidades, se ingresan observaciones generales y se valida en tiempo real la disponibilidad y precio de los productos contra Supabase antes de abrir WhatsApp. Se genera un único mensaje multiproducto estructurado vía `buildMultiProductOrderMessage` y enlace Click-to-Chat `https://wa.me/569...` con `encodeURIComponent`.
- **Administración:** Supabase Auth gestiona la sesión. El middleware y composable `useAdminAuth` verifican en la tabla `admin_users` que el usuario tenga rol `admin` o `superadmin` antes de conceder acceso al dashboard.
