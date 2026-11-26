import { describe, it, expect } from 'vitest';
import type { Category, Product } from '~/types';

describe('Lógica de Categorías y Reglas de Integridad', () => {
  const categories: Category[] = [
    { id: 'cat-1', name: 'Tortas', slug: 'tortas', description: '', image_path: null, is_active: true, sort_order: 1, created_at: '', updated_at: '' },
    { id: 'cat-2', name: 'Brownies', slug: 'brownies', description: '', image_path: null, is_active: true, sort_order: 2, created_at: '', updated_at: '' },
    { id: 'cat-3', name: 'Temporada', slug: 'temporada', description: '', image_path: null, is_active: false, sort_order: 3, created_at: '', updated_at: '' },
  ];

  const products: Pick<Product, 'id' | 'category_id' | 'is_active'>[] = [
    { id: 'p1', category_id: 'cat-1', is_active: true },
    { id: 'p2', category_id: 'cat-1', is_active: true },
  ];

  it('impide eliminar una categoría que tenga productos asociados', () => {
    const categoryIdToDelete = 'cat-1';
    const associatedCount = products.filter((p) => p.category_id === categoryIdToDelete).length;

    const canDelete = associatedCount === 0;
    expect(canDelete).toBe(false);
  });

  it('permite eliminar una categoría cuando no tiene productos asociados', () => {
    const categoryIdToDelete = 'cat-2';
    const associatedCount = products.filter((p) => p.category_id === categoryIdToDelete).length;

    const canDelete = associatedCount === 0;
    expect(canDelete).toBe(true);
  });

  it('filtra categorías inactivas en el catálogo público', () => {
    const activeCats = categories.filter((c) => c.is_active);
    expect(activeCats).toHaveLength(2);
    expect(activeCats.map((c) => c.slug)).not.toContain('temporada');
  });
});
