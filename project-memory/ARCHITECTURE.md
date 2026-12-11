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
- **Carrito de compras & WhatsApp:** El cliente agrega productos simples o variantes de tamaño al carrito mediante el composable `useCart` (con estado compartido reactivo y sincronización segura con `localStorage` en cliente). Cada ítem con variante se gestiona de forma diferenciada con clave compuesta `${productId}__${variantId}` para permitir múltiples tamaños del mismo producto simultáneamente. Desde el drawer `CartDrawer.vue` se modifican cantidades, se visualiza el tamaño seleccionado, se ingresan observaciones generales y se valida en tiempo real la disponibilidad y precio de los productos y variantes contra Supabase antes de abrir WhatsApp. Se genera un único mensaje multiproducto estructurado vía `buildMultiProductOrderMessage` (incluyendo la línea de tamaño cuando corresponde) y enlace Click-to-Chat `https://wa.me/569...` con `encodeURIComponent`.
- **Administración:** Supabase Auth gestiona la sesión. El middleware y composable `useAdminAuth` verifican en la tabla `admin_users` que el usuario tenga rol `admin` o `superadmin` antes de conceder acceso al dashboard. La gestión de variantes de producto en `/admin/productos/nuevo` y `/admin/productos/[id]` permite configurar múltiples tamaños y precios, sincronizando atómicamente la tabla `product_variants` con la tabla `products`.
- **Módulo de Costos, Recetas y Rentabilidad (privado):** Reside exclusivamente en `/admin/costos/*` y en los formularios administrativos de `/admin/productos/*`. Utiliza un motor determinístico centralizado (`utils/units.ts` y `utils/costCalculator.ts`) que calcula dinámicamente costos de preparación, presentación y comparativa de precios (margen, recargo, multiplicador con redondeo comercial). Cada producto o variante opera en modalidad `manual` (predeterminada) o `recipe`, con opción de actualización automática transaccional en PostgreSQL (`calculate_assignment_suggested_price` + triggers + `product_price_history`) que sincroniza únicamente `products.price` / `product_variants.price` como única fuente de verdad comercial para el catálogo público y el carrito. Ninguna consulta pública ni payload SSR expone tablas o datos privados de costos.
