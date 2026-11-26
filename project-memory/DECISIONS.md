# Registro de Decisiones de Arquitectura (ADR) — Cocholatte Repostero

## ADR 01: Venta Directa por WhatsApp en lugar de Carrito Tradicional
- **Contexto:** Cocholatte es un emprendimiento de repostería artesanal que requiere coordinar sabores personalizados, fechas de entrega con 48 hrs de anticipación y cercanía con el cliente.
- **Decisión:** Enviar cada pedido directamente a WhatsApp con mensaje estructurado (producto, cantidad, total referencial, observaciones), sin requerir pasarelas de pago ni registro a los clientes.
- **Consecuencia:** Cero fricción de compra para el cliente, máxima tasa de conversión y cero costo de comisiones por pasarelas.

## ADR 02: Supabase como BaaS Unificado (PostgreSQL + Auth + Storage + RLS)
- **Contexto:** Se requiere alta seguridad y mínimo costo de infraestructura.
- **Decisión:** Utilizar Supabase en lugar de un backend NestJS o Docker propio. Aprovechar Row Level Security (RLS) para proteger los datos en la base de datos misma.
- **Consecuencia:** Despliegue serverless sin servidor que mantener, escalabilidad gratuita en capa hobby/starter y seguridad robusta.

## ADR 03: Nuxt 4 con Nitro Preset Vercel
- **Contexto:** Necesidad de SEO de alta calidad para redes sociales y buscadores con rendimiento óptimo.
- **Decisión:** Usar Nuxt 4 (`future: { compatibilityVersion: 4 }`) con SSR en páginas públicas (`/productos/[slug]`) y renderizado ágil en el administrador.

## ADR 04: Compresión WebP en Cliente para Fotografías
- **Contexto:** Los administradores suben fotos desde celulares con cámaras de 12-48 megapíxeles (archivos de 5 a 15 MB).
- **Decisión:** Implementar compresión automática mediante HTML Canvas a WebP (máximo 1600px de lado y calidad 85%) antes de subir a Supabase Storage.
- **Consecuencia:** Reducción drástica del ancho de banda y carga ultrarrápida del catálogo en dispositivos móviles.

## ADR 05: Inlining de Dependencias Críticas SSR en Nitro para Vercel
- **Contexto:** Al desplegar en Vercel Functions (AWS Lambda), el árbol de dependencias podado por el runtime no incluía paquetes transitivos requeridos por los chunks de Nitro (`vue-bundle-renderer` y `@vue/shared`), disparando errores 500 (`ERR_MODULE_NOT_FOUND`).
- **Decisión:** Declarar `vue-bundle-renderer` y `@vue/shared` como dependencias directas en `package.json` y configurarlas en `nitro.externals.inline` dentro de `nuxt.config.ts`.
- **Consecuencia:** Los chunks serverless inliningan el código del renderer y empaquetan `@vue/shared` en el `node_modules` aislado de la función serverless, garantizando arranque libre de dependencias no resueltas.

