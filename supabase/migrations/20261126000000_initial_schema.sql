-- Migración Inicial: Cocholatte Repostero
-- Extensiones requeridas
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. TABLA: categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  image_path TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger updated_at para categories
CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Índices categories
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order);

-- 2. TABLA: products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  image_path TEXT,
  additional_images JSONB DEFAULT '[]'::jsonb,
  availability VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'made_to_order', 'sold_out')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger updated_at para products
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Índices products
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON products(sort_order);

-- 3. TABLA: site_content
CREATE TABLE IF NOT EXISTS site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key VARCHAR(50) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  subtitle TEXT,
  description TEXT,
  image_path TEXT,
  button_text VARCHAR(100),
  additional_data JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger updated_at para site_content
CREATE TRIGGER update_site_content_updated_at
  BEFORE UPDATE ON site_content
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. TABLA: site_settings (registro único garantizado)
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name VARCHAR(150) NOT NULL DEFAULT 'Cocholatte Repostero',
  whatsapp_number VARCHAR(20) NOT NULL DEFAULT '56912345678',
  instagram_url VARCHAR(255) DEFAULT 'https://instagram.com/cocholatte',
  facebook_url VARCHAR(255),
  contact_email VARCHAR(150),
  business_hours TEXT DEFAULT 'Lunes a Sábado: 10:00 a 19:00 hrs',
  location TEXT DEFAULT 'Rancagua, Región de O''Higgins, Chile',
  delivery_information TEXT DEFAULT 'Entregas a coordinar con 48 hrs de anticipación.',
  seo_title VARCHAR(150) DEFAULT 'Cocholatte Repostero — Repostería Artesanal con Amor',
  seo_description TEXT DEFAULT 'Descubre nuestras exquisitas tortas, cupcakes y dulces artesanales.',
  seo_image_path TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger updated_at para site_settings
CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. TABLA: admin_users (Identificación segura ligada a auth.users)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  role VARCHAR(50) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Función auxiliar para verificar si el usuario conectado es admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

--------------------------------------------------------------------------------
-- POLÍTICAS DE SEGURIDAD (ROW LEVEL SECURITY - RLS)
--------------------------------------------------------------------------------

-- Habilitar RLS en todas las tablas
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- 1. Políticas para categories
-- Público: Solo lectura de categorías activas
CREATE POLICY "Public categories are viewable by everyone" 
  ON categories FOR SELECT 
  USING (is_active = true OR is_admin());

-- Admin: Acceso total
CREATE POLICY "Admins have full access to categories" 
  ON categories FOR ALL 
  USING (is_admin())
  WITH CHECK (is_admin());

-- 2. Políticas para products
-- Público: Solo lectura de productos activos cuya categoría esté activa
CREATE POLICY "Public products are viewable by everyone" 
  ON products FOR SELECT 
  USING (
    (is_active = true AND EXISTS (
      SELECT 1 FROM categories c WHERE c.id = products.category_id AND c.is_active = true
    ))
    OR is_admin()
  );

-- Admin: Acceso total
CREATE POLICY "Admins have full access to products" 
  ON products FOR ALL 
  USING (is_admin())
  WITH CHECK (is_admin());

-- 3. Políticas para site_content
-- Público: Lectura general
CREATE POLICY "Public can view site content" 
  ON site_content FOR SELECT 
  TO public 
  USING (true);

-- Admin: Modificación total
CREATE POLICY "Admins have full access to site content" 
  ON site_content FOR ALL 
  USING (is_admin())
  WITH CHECK (is_admin());

-- 4. Políticas para site_settings
-- Público: Lectura general de configuraciones públicas
CREATE POLICY "Public can view site settings" 
  ON site_settings FOR SELECT 
  TO public 
  USING (true);

-- Admin: Modificación de configuraciones
CREATE POLICY "Admins have full access to site settings" 
  ON site_settings FOR ALL 
  USING (is_admin())
  WITH CHECK (is_admin());

-- 5. Políticas para admin_users
-- Solo administradores autenticados pueden ver la lista de admins
CREATE POLICY "Admins can view admin_users list" 
  ON admin_users FOR SELECT 
  USING (is_admin());

CREATE POLICY "Admins can manage admin_users" 
  ON admin_users FOR ALL 
  USING (is_admin())
  WITH CHECK (is_admin());

--------------------------------------------------------------------------------
-- CONFIGURACIÓN DE STORAGE (BUCKETS Y POLÍTICAS)
--------------------------------------------------------------------------------
-- Crear buckets para imágenes públicas si no existen
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('products', 'products', true),
  ('categories', 'categories', true),
  ('site', 'site', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas de Storage:
-- Público puede ver imágenes de buckets públicos
CREATE POLICY "Public images viewable"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('products', 'categories', 'site'));

-- Solo administradores pueden insertar/actualizar/eliminar imágenes
CREATE POLICY "Admins can upload images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id IN ('products', 'categories', 'site') AND is_admin());

CREATE POLICY "Admins can update images"
  ON storage.objects FOR UPDATE
  USING (bucket_id IN ('products', 'categories', 'site') AND is_admin())
  WITH CHECK (bucket_id IN ('products', 'categories', 'site') AND is_admin());

CREATE POLICY "Admins can delete images"
  ON storage.objects FOR DELETE
  USING (bucket_id IN ('products', 'categories', 'site') AND is_admin());

--------------------------------------------------------------------------------
-- PERMISOS Y CONCESIÓN DE PRIVILEGIOS (GRANTS PARA API REST / POSTGREST)
--------------------------------------------------------------------------------
-- Requerido cuando "Grant API access to new tables automatically" está desactivado.
-- Otorga los privilegios DCL base; las políticas RLS anteriores gobiernan qué filas se permiten.

-- 1. Permiso de uso del esquema público
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Permiso de ejecución en funciones
GRANT EXECUTE ON FUNCTION update_updated_at_column() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION is_admin() TO anon, authenticated, service_role;

-- 3. Permisos sobre tabla categories
-- anon: Solo lectura de categorías
GRANT SELECT ON TABLE categories TO anon;
-- authenticated: Lectura y gestión completa (RLS restringe mutación a administradores)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE categories TO authenticated;
-- service_role: Acceso total de servicio
GRANT ALL ON TABLE categories TO service_role;

-- 4. Permisos sobre tabla products
-- anon: Solo lectura de productos
GRANT SELECT ON TABLE products TO anon;
-- authenticated: Lectura y gestión completa (RLS restringe mutación a administradores)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE products TO authenticated;
GRANT ALL ON TABLE products TO service_role;

-- 5. Permisos sobre tabla site_content
GRANT SELECT ON TABLE site_content TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE site_content TO authenticated;
GRANT ALL ON TABLE site_content TO service_role;

-- 6. Permisos sobre tabla site_settings
GRANT SELECT ON TABLE site_settings TO anon;
GRANT SELECT, UPDATE ON TABLE site_settings TO authenticated;
GRANT ALL ON TABLE site_settings TO service_role;

-- 7. Permisos sobre tabla admin_users
-- anon: NINGÚN permiso (la tabla admin_users es completamente invisible para público no autenticado)
-- authenticated: Permite consultar el rol del usuario autenticado (RLS restringe a admins)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE admin_users TO authenticated;
GRANT ALL ON TABLE admin_users TO service_role;

-- 8. Permisos sobre Supabase Storage
GRANT USAGE ON SCHEMA storage TO anon, authenticated, service_role;
GRANT SELECT ON TABLE storage.buckets TO anon, authenticated, service_role;
GRANT SELECT ON TABLE storage.objects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE storage.objects TO authenticated;
GRANT ALL ON TABLE storage.objects TO service_role;

