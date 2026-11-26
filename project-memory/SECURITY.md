# Seguridad — Cocholatte Repostero

## 1. Principio de Menor Privilegio
La seguridad de Cocholatte Repostero no depende únicamente de ocultar botones u opciones en la interfaz de Vue. Está fuertemente protegida en la capa de datos de Supabase PostgreSQL mediante Row Level Security (RLS).

## 2. Acceso Público vs. Administradores

| Tabla | Acceso Público (Anon) | Acceso Administrador (Auth + admin_users) |
|---|---|---|
| `categories` | SELECT (solo `is_active = true`) | SELECT, INSERT, UPDATE, DELETE |
| `products` | SELECT (solo `is_active = true` y categoría activa) | SELECT, INSERT, UPDATE, DELETE |
| `site_content` | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `site_settings` | SELECT | SELECT, UPDATE |
| `admin_users` | NINGUNO (denegado) | SELECT, INSERT, UPDATE, DELETE |
| Storage (`products`, `categories`, `site`) | SELECT (ver imágenes) | INSERT, UPDATE, DELETE (subir/borrar) |

## 3. Autorización de Administradores
Estar autenticado en `auth.users` **NO** confiere permisos administrativos automáticamente. Se requiere que el identificador `auth.uid()` exista explícitamente en la tabla `admin_users` con rol `admin` o `superadmin`. La función SQL `is_admin()` verifica esta condición con `SECURITY DEFINER`.

## 4. Gestión Segura de Credenciales
- La clave `service_role` **NUNCA** se expone en el cliente ni se sube a repositorios públicos.
- En el navegador únicamente se utiliza la anon public key (`SUPABASE_KEY`).
- Todas las entradas de texto en formularios se validan y sanitizan para prevenir inyecciones o renderizado indebido de HTML.
