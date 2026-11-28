import { describe, it, expect } from 'vitest';
import {
  cleanPhoneNumber,
  buildWhatsAppOrderMessage,
  buildMultiProductOrderMessage,
  getWhatsAppLink,
} from '~/utils/whatsapp';
import type { CartItem } from '~/types';

describe('cleanPhoneNumber — Normalización de teléfono para Chile', () => {
  it('normaliza un número local de 9 dígitos agregando el prefijo 56', () => {
    expect(cleanPhoneNumber('912345678')).toBe('56912345678');
  });

  it('limpia espacios, guiones y signos más', () => {
    expect(cleanPhoneNumber('+56 9 1234-5678')).toBe('56912345678');
  });

  it('mantiene intacto un número ya formateado en 569XXXXXXXX', () => {
    expect(cleanPhoneNumber('56987654321')).toBe('56987654321');
  });

  it('devuelve cadena vacía si el teléfono es nulo o indefinido', () => {
    expect(cleanPhoneNumber(null)).toBe('');
    expect(cleanPhoneNumber(undefined)).toBe('');
    expect(cleanPhoneNumber('')).toBe('');
  });
});

describe('buildWhatsAppOrderMessage — Generación de mensaje individual', () => {
  it('construye el mensaje con el formato requerido sin emojis', () => {
    const msg = buildWhatsAppOrderMessage({
      productName: 'Torta de chocolate',
      quantity: 2,
      unitPrice: 15000,
      notes: 'Es para un cumpleaños.',
    });

    expect(msg).toContain('¡Hola, Cocholatte!');
    expect(msg).not.toContain('🍰');
    expect(msg).toContain('Producto: Torta de chocolate');
    expect(msg).toContain('Cantidad: 2');
    expect(msg).toMatch(/Precio unitario: \$15\.000/);
    expect(msg).toMatch(/Total referencial: \$30\.000/);
    expect(msg).toContain('Observaciones: Es para un cumpleaños.');
    expect(msg).toContain('¿Podrían confirmarme la disponibilidad y coordinar la entrega?');
  });

  it('omite la línea de observaciones si están vacías', () => {
    const msg = buildWhatsAppOrderMessage({
      productName: 'Brownie',
      quantity: 1,
      unitPrice: 3000,
    });

    expect(msg).not.toContain('Observaciones:');
    expect(msg).toContain('Cantidad: 1');
    expect(msg).toMatch(/Total referencial: \$3\.000/);
  });

  it('asegura cantidad mínima de 1 unidad', () => {
    const msg = buildWhatsAppOrderMessage({
      productName: 'Cupcake',
      quantity: -5,
      unitPrice: 2000,
    });

    expect(msg).toContain('Cantidad: 1');
  });
});

describe('buildMultiProductOrderMessage — Mensaje multiproducto para carrito', () => {
  const sampleItems: CartItem[] = [
    {
      id: 'p1',
      name: 'Torta de chocolate',
      slug: 'torta-de-chocolate',
      price: 25000,
      quantity: 1,
      availability: 'available',
      is_active: true,
    },
    {
      id: 'p2',
      name: 'Brownies artesanales',
      slug: 'brownies-artesanales',
      price: 6500,
      quantity: 2,
      availability: 'available',
      is_active: true,
    },
    {
      id: 'p3',
      name: 'Cupcakes de vainilla',
      slug: 'cupcakes-de-vainilla',
      price: 1500,
      quantity: 6,
      availability: 'available',
      is_active: true,
    },
  ];

  it('genera el formato multiproducto exacto especificado', () => {
    const msg = buildMultiProductOrderMessage({
      items: sampleItems,
      notes: 'Es para un cumpleaños.',
    });

    expect(msg).toContain('¡Hola, Cocholatte!\n\nMe gustaría realizar el siguiente pedido:');
    expect(msg).toContain('1. Torta de chocolate\nCantidad: 1\nPrecio unitario: $25.000\nSubtotal: $25.000');
    expect(msg).toContain('2. Brownies artesanales\nCantidad: 2\nPrecio unitario: $6.500\nSubtotal: $13.000');
    expect(msg).toContain('3. Cupcakes de vainilla\nCantidad: 6\nPrecio unitario: $1.500\nSubtotal: $9.000');
    expect(msg).toContain('Total referencial: $47.000');
    expect(msg).toContain('Observaciones:\nEs para un cumpleaños.');
    expect(msg).toContain('¿Podrían confirmarme la disponibilidad y coordinar la entrega?');
  });

  it('incluye la línea de tamaño cuando un producto tiene variante seleccionada', () => {
    const itemsWithVariants: CartItem[] = [
      {
        id: 'p1__v1',
        product_id: 'p1',
        variant_id: 'v1',
        variant_name: 'Mediana (8-10 porciones)',
        name: 'Hogaza de Masa Madre',
        slug: 'hogaza-de-masa-madre',
        price: 4000,
        quantity: 2,
        availability: 'available',
        is_active: true,
      },
      {
        id: 'p2',
        name: 'Brownie tradicional',
        slug: 'brownie-tradicional',
        price: 2500,
        quantity: 1,
        availability: 'available',
        is_active: true,
      },
    ];

    const msg = buildMultiProductOrderMessage({
      items: itemsWithVariants,
    });

    expect(msg).toContain('1. Hogaza de Masa Madre\nTamaño: Mediana (8-10 porciones)\nCantidad: 2\nPrecio unitario: $4.000\nSubtotal: $8.000');
    expect(msg).toContain('2. Brownie tradicional\nCantidad: 1\nPrecio unitario: $2.500\nSubtotal: $2.500');
    expect(msg).not.toContain('2. Brownie tradicional\nTamaño:');
    expect(msg).toContain('Total referencial: $10.500');
  });

  it('no contiene emojis decorativos en el mensaje', () => {
    const msg = buildMultiProductOrderMessage({
      items: sampleItems,
    });

    // Validar ausencia de emojis
    expect(msg).not.toMatch(/[\u{1F300}-\u{1F9FF}]/u);
    expect(msg).not.toContain('🍰');
  });

  it('devuelve cadena vacía si no hay productos', () => {
    const msg = buildMultiProductOrderMessage({
      items: [],
    });
    expect(msg).toBe('');
  });

  it('omite la sección de observaciones cuando no se ingresan notas', () => {
    const msg = buildMultiProductOrderMessage({
      items: [sampleItems[0]],
      notes: '   ',
    });

    expect(msg).not.toContain('Observaciones:');
    expect(msg).toContain('Total referencial: $25.000');
  });
});

describe('getWhatsAppLink — Enlace Click to Chat', () => {
  it('genera enlace con https://wa.me/ y mensaje codificado con encodeURIComponent', () => {
    const phone = '912345678';
    const message = '¡Hola! Pedido de prueba';
    const link = getWhatsAppLink(phone, message);

    expect(link).toBe(`https://wa.me/56912345678?text=${encodeURIComponent(message)}`);
  });

  it('devuelve cadena vacía si no existe teléfono válido', () => {
    expect(getWhatsAppLink('', 'Hola')).toBe('');
    expect(getWhatsAppLink(null, 'Hola')).toBe('');
  });
});
