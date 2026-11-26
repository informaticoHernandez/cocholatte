-- Datos de Demostración Iniciales (Seed Opcional)
-- Cocholatte Repostero

-- 1. Insertar Categorías Iniciales
INSERT INTO categories (id, name, slug, description, image_path, is_active, sort_order)
VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Tortas', 'tortas', 'Tortas artesanales para celebraciones y momentos inolvidables.', '/images/seed/torta-chocolate.svg', true, 1),
  ('c1000000-0000-0000-0000-000000000002', 'Cupcakes', 'cupcakes', 'Delicados pastelitos individuales con suaves cremas y rellenos.', '/images/seed/cupcakes-vainilla.svg', true, 2),
  ('c1000000-0000-0000-0000-000000000003', 'Galletas', 'galletas', 'Galletas horneadas con mantequilla premium y chips de chocolate.', '/images/seed/galletas-chocolate.svg', true, 3),
  ('c1000000-0000-0000-0000-000000000004', 'Brownies', 'brownies', 'Fudge brownies intensos de chocolate belga, nueces y manjar.', '/images/seed/brownies.svg', true, 4),
  ('c1000000-0000-0000-0000-000000000005', 'Cheesecakes', 'cheesecakes', 'Textura cremosa inigualable con coulis de frutos del bosque.', '/images/seed/cheesecake.svg', true, 5),
  ('c1000000-0000-0000-0000-000000000006', 'Postres', 'postres', 'Alfajores, tartaletas y delicias individuales para endulzar el día.', '/images/seed/alfajores.svg', true, 6)
ON CONFLICT (slug) DO NOTHING;

-- 2. Insertar Productos Iniciales
INSERT INTO products (id, category_id, name, slug, description, price, image_path, availability, is_active, is_featured, sort_order)
VALUES
  (
    'a1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'Torta de Chocolate Fudge',
    'torta-chocolate-fudge',
    'Tres capas de bizcocho húmedo de cacao 70%, relleno de manjar artesanal y ganache sedosa de chocolate semiamargo. Decorada con virutas de chocolate y frutos secos.',
    24990,
    '/images/seed/torta-chocolate.svg',
    'available',
    true,
    true,
    1
  ),
  (
    'a1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000001',
    'Torta de Frutillas y Crema Chantilly',
    'torta-frutillas-crema',
    'Bizcochuelo de vainilla esponjoso, remojado en almíbar casero, abundante crema chantilly ligera y frutillas frescas de temporada.',
    22990,
    '/images/seed/torta-frutillas.svg',
    'available',
    true,
    true,
    2
  ),
  (
    'a1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000005',
    'Cheesecake New York Frutos Rojos',
    'cheesecake-frutos-rojos',
    'Horneado lentamente sobre una base crocante de galletas de canela. Cubierto con mermelada artesanal de frambuesas y moras.',
    19990,
    '/images/seed/cheesecake.svg',
    'available',
    true,
    true,
    3
  ),
  (
    'a1000000-0000-0000-0000-000000000004',
    'c1000000-0000-0000-0000-000000000004',
    'Caja de Brownies Artesanales (6 unidades)',
    'caja-brownies-artesanales',
    'Caja degustación con 6 cuadrados de brownie melcochoso: 2 clásicos nuez, 2 con centro de manjar y 2 con topping de chocolate blanco.',
    10990,
    '/images/seed/brownies.svg',
    'available',
    true,
    true,
    4
  ),
  (
    'a1000000-0000-0000-0000-000000000005',
    'c1000000-0000-0000-0000-000000000002',
    'Set Cupcakes Vainilla y Frambuesa (6 un.)',
    'set-cupcakes-vainilla',
    'Pastelitos suaves de vainilla Bourbon con corazón de coulis de frambuesa y frosting de buttercream rosa pastel.',
    9500,
    '/images/seed/cupcakes-vainilla.svg',
    'available',
    true,
    false,
    5
  ),
  (
    'a1000000-0000-0000-0000-000000000006',
    'c1000000-0000-0000-0000-000000000003',
    'Galletas Choco-Chips Clásicas (Docena)',
    'galletas-choco-chips-docena',
    'Crujientes por fuera y suaves por dentro, preparadas con auténtica mantequilla y trozos generosos de chocolate amargo.',
    7990,
    '/images/seed/galletas-chocolate.svg',
    'available',
    true,
    false,
    6
  ),
  (
    'a1000000-0000-0000-0000-000000000007',
    'c1000000-0000-0000-0000-000000000006',
    'Alfajores de Maicena Artesanales (8 un.)',
    'alfajores-maicena-artesanales',
    'Masa que se deshace en el paladar, relleno con abundante manjar de campo y bordes pasados por coco rallado fino.',
    6500,
    '/images/seed/alfajores.svg',
    'made_to_order',
    true,
    false,
    7
  ),
  (
    'a1000000-0000-0000-0000-000000000008',
    'c1000000-0000-0000-0000-000000000006',
    'Tartaleta de Frutas de la Estación',
    'tartaleta-frutas-estacion',
    'Masa quebrada crocante, cama de crema pastelera artesanal y selección fresca de kiwi, frutillas, durazno y uvas con brillo suave.',
    16990,
    '/images/seed/tartaleta.svg',
    'sold_out',
    true,
    false,
    8
  )
ON CONFLICT (slug) DO NOTHING;

-- 3. Insertar Contenidos de Sitio Iniciales
INSERT INTO site_content (section_key, title, subtitle, description, image_path, button_text, additional_data)
VALUES
  (
    'hero',
    'Momentos dulces, hechos con amor.',
    'Descubre nuestras delicias artesanales, preparadas especialmente para ti y tus momentos más especiales.',
    'Pastelería fina y repostería personalizada elaborada a mano con ingredientes de primera calidad.',
    '/images/hero-pastry.svg',
    'Descubre nuestras delicias',
    '{"badge": "Repostería Artesanal", "floating_note": "100% hecho a mano"}'::jsonb
  ),
  (
    'about',
    'Nuestra Pasión Pastelera',
    'El arte de endulzar cada celebración con dedicación y calidez',
    'En Cocholatte Repostero creemos que cada momento especial merece un postre memorable. Nacimos como un emprendimiento familiar enfocado en rescatar el sabor auténtico de la pastelería hecha en casa, combinándolo con técnicas modernas de decoración y los más finos ingredientes. Cada receta se hornea con amor y atención al más mínimo detalle.',
    '/images/about-pastry.svg',
    'Conoce más',
    '{"stats": [{"label": "Recetas Únicas", "value": "+25"}, {"label": "Clientes Felices", "value": "100%"}, {"label": "Amor por el detalle", "value": "100%"}]}'::jsonb
  ),
  (
    'orders_info',
    'Información de Pedidos y Entregas',
    'Todo lo que necesitas saber para encargar tus delicias',
    'Para garantizar la frescura y máxima calidad de nuestros productos horneados, todos los pedidos se coordinan de forma personalizada.',
    NULL,
    NULL,
    '{"anticipation": "Coordinar con al menos 48 horas de anticipación para tortas clásicas y 5 días para pedidos personalizados o eventos.", "delivery_area": "Entregas en Rancagua y comunas aledañas o retiro en punto céntrico acordado.", "custom_orders": "Adaptamos decoraciones temáticas para cumpleaños, aniversarios y fechas especiales."}'::jsonb
  ),
  (
    'contact',
    'Contáctanos y Endulza tu Día',
    'Estamos atentos para resolver tus consultas y recibir tus pedidos',
    'Escríbenos directamente por WhatsApp para consultar disponibilidad y fechas de entrega.',
    NULL,
    'Escribir por WhatsApp',
    '{}'::jsonb
  )
ON CONFLICT (section_key) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description;

-- 4. Insertar Configuración General Inicial (Único Registro)
INSERT INTO site_settings (
  id,
  business_name,
  whatsapp_number,
  instagram_url,
  facebook_url,
  contact_email,
  business_hours,
  location,
  delivery_information,
  seo_title,
  seo_description
)
VALUES (
  'd1000000-0000-0000-0000-000000000001',
  'Cocholatte Repostero',
  '56912345678',
  'https://instagram.com/cocholatte',
  NULL,
  'contacto@cocholatte.cl',
  'Lunes a Sábado de 10:00 a 19:00 hrs',
  'Rancagua, Región de O''Higgins, Chile',
  'Pedidos con 48 hrs de anticipación. Entregas a convenir en Rancagua y alrededores.',
  'Cocholatte Repostero — Repostería Artesanal con Amor',
  'Catálogo digital de pastelería artesanal en Chile. Tortas, brownies, cupcakes y pedidos directos por WhatsApp.'
)
ON CONFLICT (id) DO NOTHING;
