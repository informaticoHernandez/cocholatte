/**
 * Genera slugs amigables para SEO a partir de texto
 */
export function generateSlug(text: string): string {
  if (!text) return '';
  return text
    .toString()
    .normalize('NFD') // descompone acentos
    .replace(/[\u0300-\u036f]/g, '') // remueve acentos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // remueve caracteres no alfanuméricos
    .replace(/[\s_-]+/g, '-') // reemplaza espacios y guiones bajos por un solo guión
    .replace(/^-+|-+$/g, ''); // remueve guiones al inicio o final
}
