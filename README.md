# Cocholatte Repostero — Repostería Artesanal 🍰

Sitio web y catálogo digital moderno, elegante y administrable para **Cocholatte Repostero**, desarrollado con Nuxt 4, Vue 3, Tailwind CSS, TypeScript, Supabase y Vercel.

---

## 🚀 Tecnologías

- **Framework:** Nuxt 4 (`future: { compatibilityVersion: 4 }`)
- **Frontend:** Vue 3 (Composition API + `<script setup>`)
- **Lenguaje:** TypeScript en modo estricto
- **Estilos & Diseño:** Tailwind CSS con tokens extraídos del logo oficial
- **Iconos:** Lucide Icons & SVG artesanales
- **Animaciones:** GSAP & Microinteracciones CSS
- **Base de Datos & Auth & Storage:** Supabase PostgreSQL con Row Level Security (RLS)
- **Pruebas:** Vitest (25 pruebas unitarias)
- **Plataforma de Despliegue:** Vercel

---

## 📋 Requisitos Previos

- Node.js versión 20.x o superior
- npm o pnpm
- Cuenta gratuita en [Supabase](https://supabase.com)

---

## ⚙️ Instalación Local

1. **Clonar o abrir el repositorio:**
   ```bash
   cd "cocholatte app"
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Copia `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
   Rellena tus credenciales de Supabase:
   ```env
   SUPABASE_URL=https://tu-proyecto.supabase.co
   SUPABASE_KEY=tu-anon-public-key
   NUXT_PUBLIC_DEFAULT_WHATSAPP=56912345678
   ```

4. **Ejecutar migraciones en Supabase:**
   - Abre tu proyecto en Supabase > **SQL Editor**.
   - Ejecuta el script: `supabase/migrations/20261126000000_initial_schema.sql`
   - (Opcional) Ejecuta los datos de prueba: `supabase/seed.sql`

5. **Crear el primer usuario administrador:**
   - En Supabase > **Authentication** > **Users**, crea tu usuario administrador con email y contraseña.
   - En el **SQL Editor**, vincula el usuario a la tabla `admin_users`:
     ```sql
     INSERT INTO admin_users (id, email, role)
     VALUES ('UUID_DEL_USUARIO_CREADO', 'tu-email@cocholatte.cl', 'admin');
     ```

6. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   El sitio estará disponible en `http://localhost:3000`.

---

## 🧪 Pruebas Unitarias

Para ejecutar la suite de pruebas unitarias con Vitest:
```bash
npm test
```

---

## 🚢 Despliegue en Vercel

1. Sube tu repositorio a GitHub o GitLab.
2. En [vercel.com](https://vercel.com), importa el proyecto `cocholatte`.
3. Vercel detectará Nuxt automáticamente.
4. En **Environment Variables**, añade:
   - `SUPABASE_URL`
   - `SUPABASE_KEY`
   - `NUXT_PUBLIC_DEFAULT_WHATSAPP`
   - `NUXT_PUBLIC_SITE_URL`
5. Presiona **Deploy**.

---

## 📁 Estructura del Proyecto

Consulta la carpeta `project-memory/` para la documentación exhaustiva del proyecto:
- `project-memory/PROJECT_CONTEXT.md`
- `project-memory/ARCHITECTURE.md`
- `project-memory/DESIGN_SYSTEM.md`
- `project-memory/DATABASE.md`
- `project-memory/SECURITY.md`
- `project-memory/DEPLOYMENT.md`
- `project-memory/IMPLEMENTATION_STATUS.md`
- `project-memory/DECISIONS.md`
