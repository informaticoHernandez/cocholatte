import { describe, it, expect } from 'vitest';
import { cleanPhoneNumber, buildWhatsAppOrderMessage, getWhatsAppLink } from '~/utils/whatsapp';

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

describe('buildWhatsAppOrderMessage — Generación de mensaje de pedido', () => {
  it('construye el mensaje con el formato exacto requerido', () => {
    const msg = buildWhatsAppOrderMessage({
      productName: 'Torta de chocolate',
      quantity: 2,
      unitPrice: 15000,
      notes: 'Es para un cumpleaños.',
    });

    expect(msg).toContain('¡Hola, Cocholatte! 🍰');
    expect(msg).toContain('Producto: Torta de chocolate');
    expect(msg).toContain('Cantidad: 2');
    expect(msg).toMatch(/Precio unitario: \$15\.000/);
    expect(msg).toMatch(/Total referencial: \$30\.000/);
    expect(msg).toContain('Observaciones: Es para un cumpleaños.');
    expect(msg).toContain('¿Tienen disponibilidad?');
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

describe('getWhatsAppLink — Enlace Click to Chat', () => {
  it('genera enlace con https://wa.me/ y mensaje codificado con encodeURIComponent', () => {
    const phone = '912345678';
    const message = '¡Hola! 🍰 Pedido';
    const link = getWhatsAppLink(phone, message);

    expect(link).toBe(`https://wa.me/56912345678?text=${encodeURIComponent(message)}`);
  });

  it('devuelve cadena vacía si no existe teléfono válido', () => {
    expect(getWhatsAppLink('', 'Hola')).toBe('');
    expect(getWhatsAppLink(null, 'Hola')).toBe('');
  });
});
