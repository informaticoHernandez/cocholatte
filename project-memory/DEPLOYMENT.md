# Despliegue en Vercel & Configuración — Cocholatte Repostero

## 1. Variables de Entorno en Vercel
En el panel del proyecto en Vercel (Settings > Environment Variables), configurar:

```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_KEY=tu-anon-public-key
NUXT_PUBLIC_DEFAULT_WHATSAPP=569XXXXXXXX
NUXT_PUBLIC_SITE_URL=https://tu-dominio.vercel.app
```

## 2. Build & Salida Nitro
Nuxt 4 está preconfigurado con el preset `nitro: { preset: 'vercel' }`.
- Comando de Build: `npm run build`
- Directorio de salida: detectado automáticamente por Vercel (`.output`).
- Node.js Version: 20.x o 22.x LTS.

## 3. Procedimiento para Conectar Supabase
1. Crear un proyecto en [supabase.com](https://supabase.com).
2. Ir a SQL Editor y ejecutar el archivo `supabase/migrations/20261126000000_initial_schema.sql`.
3. (Opcional) Ejecutar `supabase/seed.sql` para cargar los productos y categorías demostrativas iniciales.
4. Crear el primer administrador:
   - En Supabase > Authentication > Users, invitar o crear el usuario con correo y contraseña.
   - En SQL Editor, registrar el ID del usuario en `admin_users`:
     ```sql
     INSERT INTO admin_users (id, email, role)
     VALUES ('UUID_DEL_USUARIO_CREADO', 'tu-correo@cocholatte.cl', 'admin');
     ```
5. En Supabase > Project Settings > API, copiar la `Project URL` y `anon public key` y colocarlas en `.env` (local) y en las variables de Vercel (producción).

## 4. Resolución de Empaquetado Serverless en Vercel
En despliegues serverless sobre AWS Lambda en Vercel con Nuxt/Nitro, las dependencias de runtime SSR deben quedar empaquetadas directamente en el artefacto de la función (`.vercel/output/functions/__fallback.func`) para evitar errores `ERR_MODULE_NOT_FOUND` al ejecutar chunks como `renderer.mjs` o `error-500.mjs`.

- Dependencias explícitas en `package.json`: `vue-bundle-renderer` y `@vue/shared`.
- Configuración en `nuxt.config.ts`:
  ```ts
  nitro: {
    preset: 'vercel',
    externals: {
      inline: [
        'vue-bundle-renderer',
        '@vue/shared'
      ]
    }
  }
  ```
- Esto garantiza que Nitro incluya e inyecte el runtime del bundle renderer y las utilidades compartidas de Vue dentro de los bundles o del `node_modules` local de la función serverless sin depender de resolución externa ausente en `/var/task`.
