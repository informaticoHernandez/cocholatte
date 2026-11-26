import { describe, it, expect } from 'vitest';
import { generateSlug } from '~/utils/slugify';

describe('generateSlug — Generación de Slugs Amigables para SEO', () => {
  it('convierte texto con mayúsculas y acentos a minúsculas y sin acentos', () => {
    expect(generateSlug('Torta de Frutillas y Crema Chantilly')).toBe('torta-de-frutillas-y-crema-chantilly');
    expect(generateSlug('Pastelería de Ñoquis & Manjar')).toBe('pasteleria-de-noquis-manjar');
  });

  it('remueve caracteres especiales y signos de puntuación', () => {
    expect(generateSlug('¡Promoción 100% Artesanal!')).toBe('promocion-100-artesanal');
    expect(generateSlug('Cheesecake (Frutos Rojos) — 8 Porciones')).toBe('cheesecake-frutos-rojos-8-porciones');
  });

  it('colapsa múltiples guiones y espacios', () => {
    expect(generateSlug('   Torta    Chocolate   ')).toBe('torta-chocolate');
    expect(generateSlug('---Torta---Mora---')).toBe('torta-mora');
  });

  it('devuelve cadena vacía si el texto es nulo o vacío', () => {
    expect(generateSlug('')).toBe('');
    expect(generateSlug(null as any)).toBe('');
  });
});
