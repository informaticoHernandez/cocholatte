import { describe, it, expect } from 'vitest';
import type { Product, ProductAvailability } from '~/types';

describe('Lógica de Productos y Disponibilidad', () => {
  const sampleProducts: Product[] = [
    {
      id: '1',
      category_id: 'cat-1',
      name: 'Torta Chocolate',
      slug: 'torta-chocolate',
      description: 'Deliciosa torta',
      price: 24990,
      image_path: '/images/seed/torta-chocolate.svg',
      additional_images: [],
      availability: 'available',
      is_active: true,
      is_featured: true,
      sort_order: 1,
      created_at: '',
      updated_at: '',
    },
    {
      id: '2',
      category_id: 'cat-1',
      name: 'Torta Frutillas',
      slug: 'torta-frutillas',
      description: 'Torta fresca',
      price: 22990,
      image_path: '/images/seed/torta-frutillas.svg',
      additional_images: [],
      availability: 'sold_out',
      is_active: true,
      is_featured: false,
      sort_order: 2,
      created_at: '',
      updated_at: '',
    },
    {
      id: '3',
      category_id: 'cat-2',
      name: 'Brownie Nuez',
      slug: 'brownie-nuez',
      description: 'Fudge brownie',
      price: 10990,
      image_path: null,
      additional_images: [],
      availability: 'made_to_order',
      is_active: false, // Borrador oculto
      is_featured: false,
      sort_order: 3,
      created_at: '',
      updated_at: '',
    },
  ];

  it('excluye productos inactivos del catálogo público', () => {
    const publicProducts = sampleProducts.filter((p) => p.is_active);
    expect(publicProducts).toHaveLength(2);
    expect(publicProducts.map((p) => p.slug)).not.toContain('brownie-nuez');
  });

  it('identifica correctamente productos agotados', () => {
    const soldOut = sampleProducts.filter((p) => p.availability === 'sold_out');
    expect(soldOut).toHaveLength(1);
    expect(soldOut[0].name).toBe('Torta Frutillas');
  });

  it('filtra productos por categoría', () => {
    const category1Products = sampleProducts.filter((p) => p.category_id === 'cat-1');
    expect(category1Products).toHaveLength(2);
  });

  it('calcula el total de un producto por cantidad', () => {
    const product = sampleProducts[0];
    const qty = 3;
    const total = product.price * qty;
    expect(total).toBe(74970);
  });
});
