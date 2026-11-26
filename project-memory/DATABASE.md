# Base de Datos & Almacenamiento — Supabase

## 1. Esquema Relacional PostgreSQL
Se definieron 5 tablas principales en `supabase/migrations/20261126000000_initial_schema.sql`:

### `categories`
- `id` UUID PK default gen_random_uuid()
- `name` VARCHAR(100) NOT NULL
- `slug` VARCHAR(120) NOT NULL UNIQUE
- `description` TEXT
- `image_path` TEXT
- `is_active` BOOLEAN DEFAULT true
- `sort_order` INTEGER DEFAULT 0
- `created_at`, `updated_at` TIMESTAMPTZ

### `products`
- `id` UUID PK default gen_random_uuid()
- `category_id` UUID FK -> categories(id) ON DELETE RESTRICT
- `name` VARCHAR(150) NOT NULL
- `slug` VARCHAR(180) NOT NULL UNIQUE
- `description` TEXT NOT NULL
- `price` INTEGER NOT NULL CHECK (price > 0)
- `image_path` TEXT
- `additional_images` JSONB DEFAULT '[]'::jsonb
- `availability` VARCHAR(20) CHECK (availability IN ('available', 'made_to_order', 'sold_out'))
- `is_active` BOOLEAN DEFAULT true
- `is_featured` BOOLEAN DEFAULT false
- `sort_order` INTEGER DEFAULT 0
- `created_at`, `updated_at` TIMESTAMPTZ

### `site_content`
- `id` UUID PK
- `section_key` VARCHAR(50) NOT NULL UNIQUE ('hero', 'about', 'orders_info', 'contact')
- `title` VARCHAR(200) NOT NULL
- `subtitle` TEXT
- `description` TEXT
- `image_path` TEXT
- `button_text` VARCHAR(100)
- `additional_data` JSONB DEFAULT '{}'::jsonb
- `updated_at` TIMESTAMPTZ

### `site_settings`
- Registro único de configuración general (WhatsApp, Instagram, horarios, ubicación, SEO).

### `admin_users`
- `id` UUID PK REFERENCES auth.users(id) ON DELETE CASCADE
- `email` VARCHAR(255) NOT NULL UNIQUE
- `role` VARCHAR(50) DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin'))
- `created_at` TIMESTAMPTZ

## 2. Row Level Security (RLS)
- Lectura pública: únicamente categorías activas, productos activos cuya categoría esté activa, contenidos y configuraciones públicas.
- Escritura: estrictamente restringida a usuarios que existan en la tabla `admin_users` con función `is_admin()`.

## 3. Supabase Storage
- Buckets públicos: `products`, `categories`, `site`.
- Políticas: SELECT para todo público; INSERT/UPDATE/DELETE únicamente para administradores verificados.

## 4. Concesión Explícita de Privilegios (GRANTs DCL)
Al crearse el proyecto con la opción "Grant API access to new tables automatically" desactivada, la migración incluye explícitamente:
- `GRANT USAGE ON SCHEMA public, storage` a `anon` y `authenticated`.
- `GRANT EXECUTE ON FUNCTION is_admin(), update_updated_at_column()` a `anon` y `authenticated`.
- `GRANT SELECT` a `anon` en `categories`, `products`, `site_content`, `site_settings` y `storage.objects`.
- `GRANT SELECT, INSERT, UPDATE, DELETE` a `authenticated` en `categories`, `products`, `site_content`, `admin_users` y `storage.objects`.
- `admin_users` permanece sin ningún grant para el rol `anon`.
