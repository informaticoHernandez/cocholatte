# Design System & Tokens — Cocholatte Repostero

## 1. Identidad Visual y Logo Oficial
El logo oficial de Cocholatte Repostero es la fuente de verdad. Posee un distintivo badge circular con fondo rosa, tipografía manuscrita blanca "Cocholatte", el subtítulo "REPOSTERO" y detalles ornamentales de pastelería artesanal.

El archivo oficial se aloja en `public/images/logo-cocholatte.svg` (y favicon en `public/favicon.svg`). Está protegido contra sustituciones accidentales desde el panel de administración.

## 2. Paleta Cromática (Design Tokens)
- **Rosa Principal:** `#F274AB` (`brand-pink`) — Extraído directamente del logo oficial.
- **Rosa Pastel:** `#FCE4EF` (`brand-pink-pastel`) — Fondos delicados, tarjetas y estados hover suaves.
- **Rosa Secundario:** `#F9BDD5` (`brand-pink-light`) — Acentos, bordes y adornos sutiles.
- **Rosa Oscuro:** `#D84C8A` (`brand-pink-dark`) — Hover de botones y contrastes de acento.
- **Vainilla:** `#FFF8F2` (`brand-vanilla`) — Fondo general cálido crema que evita la saturación rosa.
- **Vainilla Oscuro:** `#F5ECE3` (`brand-vanilla-dark`) — Bordes y tarjetas sutiles.
- **Chocolate Oscuro:** `#49302A` (`brand-chocolate`) — Color principal para textos, contrastes y tipografías editoriales.
- **Chocolate Claro:** `#6E4E45` (`brand-chocolate-light`) — Textos secundarios y descripciones.
- **Blanco Puro:** `#FFFFFF` — Tarjetas y superficies limpias.

## 3. Tipografía
- **Títulos y encabezados editoriales:** *Playfair Display* (serif).
- **Textos generales, navegación, precios y formularios:** *Poppins* (sans-serif).

## 4. Componentes Base Construidos
- `BaseButton`: variantes primary, secondary, outline, ghost, danger. Tamaños sm, md, lg. Indicador de carga.
- `BaseInput`: inputs accesibles con etiquetas, errores, ayudas y estilo boutique.
- `BaseSelect`: select personalizado y responsive.
- `BaseTextarea`: textarea con soporte de filas y validaciones.
- `BaseModal`: modal centrado con backdrop difuminado y cierre con Escape.
- `BaseDrawer`: drawer que se abre como bottom sheet en móvil y lateral en desktop.
- `BaseSwitch`: toggle switch para estados visible/oculto y destacados.
- `BaseBadge`: etiquetas de disponibilidad y estado (éxito, aviso, peligro, rosa).
- `BaseLoader`: indicador de carga con colores de la marca.
- `BaseSkeleton`: skeleton loaders para tarjetas y catálogo durante la carga.
- `BaseEmptyState`: estado vacío amigable con icono artesanal.
- `BaseConfirmDialog`: confirmación antes de eliminar productos o categorías.
- `BaseToast`: notificaciones reactivas de éxito/error.
- `ImageUploader`: arrastrar y soltar, selector de archivos móvil, vista previa y compresión WebP en cliente.
- `QuantitySelector`: selector de unidades (+ / -) con mínimo en 1.
- `WhatsAppButton`: botón de acción Click to Chat (flotante o en línea).
