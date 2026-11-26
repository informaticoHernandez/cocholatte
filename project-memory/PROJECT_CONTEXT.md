# Project Context — Cocholatte Repostero

## 1. Visión del Proyecto
Cocholatte Repostero es un emprendimiento de repostería artesanal chilena que busca una presencia digital boutique, moderna, atractiva y ultra sencilla de administrar.

## 2. Objetivos Principales
- **Catálogo Digital:** Exhibir productos de repostería (tortas, brownies, cupcakes, galletas, cheesecakes) con fotografías protagonistas y tipografía editorial elegante.
- **Venta por WhatsApp:** Sin carritos multiproducto innecesarios ni pasarelas de pago complejas. Los clientes eligen su producto, cantidad, notas especiales y generan el mensaje pre-estructurado con un clic para coordinar por WhatsApp.
- **Administración Sencilla:** Panel en `/admin` accesible desde celular o computador, protegido mediante Supabase Auth y validación de `admin_users`, para crear/editar productos, subir fotos optimizadas en WebP, gestionar categorías y modificar textos institucionales.
- **Formato Chileno:** Moneda CLP sin decimales con separador de miles (`$24.990`), teléfono chileno normalizado (`569XXXXXXXX`), horario y entregas locales en Rancagua y alrededores.

## 3. Repositorio y Entorno
- **Directorio de trabajo:** `cocholatte app`
- **Framework:** Nuxt 4 (Vue 3 Composition API, Vite, TypeScript estricto)
- **Estilos:** Tailwind CSS con tokens cromáticos oficiales del logo
- **Base de Datos & Auth & Storage:** Supabase PostgreSQL con Row Level Security (RLS)
- **Despliegue:** Optimizado para Vercel (preset Nitro `vercel`)
