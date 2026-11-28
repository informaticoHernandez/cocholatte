import { formatCLP } from './currency';
import type { WhatsAppOrderPayload, MultiProductOrderPayload } from '~/types';

/**
 * Normaliza y valida un número de teléfono móvil para Chile
 * Formato internacional requerido: 569XXXXXXXX (11 dígitos numéricos sin símbolos)
 */
export function cleanPhoneNumber(phone: string | null | undefined): string {
  if (!phone) return '';
  // Remover todos los caracteres no numéricos
  const digitsOnly = phone.replace(/\D/g, '');

  // Si ya viene con el código 56 y 9 dígitos
  if (digitsOnly.startsWith('569') && digitsOnly.length === 11) {
    return digitsOnly;
  }

  // Si viene con 9 dígitos empezando en 9 (e.g. 912345678)
  if (digitsOnly.startsWith('9') && digitsOnly.length === 9) {
    return `56${digitsOnly}`;
  }

  // Si viene con 8 dígitos sin el 9 inicial (e.g. 12345678)
  if (digitsOnly.length === 8) {
    return `569${digitsOnly}`;
  }

  // Si viene con 56 y luego 8 dígitos
  if (digitsOnly.startsWith('56') && digitsOnly.length === 10) {
    return `569${digitsOnly.slice(2)}`;
  }

  return digitsOnly;
}

/**
 * Construye el mensaje estructurado para WhatsApp según la especificación obligatoria
 */
export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const qty = Math.max(1, Math.floor(payload.quantity));
  const unitFormatted = formatCLP(payload.unitPrice);
  const totalFormatted = formatCLP(payload.unitPrice * qty);

  let message = `¡Hola, Cocholatte!\n\n`;
  message += `Me gustaría realizar el siguiente pedido:\n\n`;
  message += `Producto: ${payload.productName}\n`;
  message += `Cantidad: ${qty}\n`;
  message += `Precio unitario: ${unitFormatted}\n`;
  message += `Total referencial: ${totalFormatted}\n`;

  if (payload.notes && payload.notes.trim().length > 0) {
    message += `\nObservaciones: ${payload.notes.trim()}\n`;
  }

  message += `\n¿Podrían confirmarme la disponibilidad y coordinar la entrega?`;

  return message;
}

/**
 * Construye el mensaje estructurado de WhatsApp para pedidos multiproducto desde el carrito
 * Incluye la línea "Tamaño: [nombre]" cuando el producto posee una variante seleccionada.
 * Sin emojis en el mensaje de acuerdo a los requerimientos.
 */
export function buildMultiProductOrderMessage(payload: MultiProductOrderPayload): string {
  if (!payload.items || payload.items.length === 0) {
    return '';
  }

  let totalReferencial = 0;
  const itemsText = payload.items.map((item, index) => {
    const qty = Math.max(1, Math.floor(item.quantity));
    const subtotal = item.price * qty;
    totalReferencial += subtotal;

    let text = `${index + 1}. ${item.name}\n`;
    if (item.variant_name && item.variant_name.trim().length > 0) {
      text += `Tamaño: ${item.variant_name.trim()}\n`;
    }
    text += `Cantidad: ${qty}\n`;
    text += `Precio unitario: ${formatCLP(item.price)}\n`;
    text += `Subtotal: ${formatCLP(subtotal)}`;

    return text;
  }).join('\n\n');

  let message = `¡Hola, Cocholatte!\n\n`;
  message += `Me gustaría realizar el siguiente pedido:\n\n`;
  message += `${itemsText}\n\n`;
  message += `Total referencial: ${formatCLP(totalReferencial)}\n`;

  if (payload.notes && payload.notes.trim().length > 0) {
    message += `\nObservaciones:\n${payload.notes.trim()}\n`;
  }

  message += `\n¿Podrían confirmarme la disponibilidad y coordinar la entrega?`;

  return message;
}

/**
 * Genera el enlace directo Click to Chat de WhatsApp
 */
export function getWhatsAppLink(phone: string | null | undefined, message: string): string {
  const normalizedPhone = cleanPhoneNumber(phone);
  if (!normalizedPhone) {
    return '';
  }
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${normalizedPhone}?text=${encodedMessage}`;
}
