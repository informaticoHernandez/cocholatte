import { f as formatCLP } from './currency-D6Y8HxeD.mjs';

function cleanPhoneNumber(phone) {
  if (!phone) return "";
  const digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.startsWith("569") && digitsOnly.length === 11) {
    return digitsOnly;
  }
  if (digitsOnly.startsWith("9") && digitsOnly.length === 9) {
    return `56${digitsOnly}`;
  }
  if (digitsOnly.length === 8) {
    return `569${digitsOnly}`;
  }
  if (digitsOnly.startsWith("56") && digitsOnly.length === 10) {
    return `569${digitsOnly.slice(2)}`;
  }
  return digitsOnly;
}
function buildWhatsAppOrderMessage(payload) {
  const qty = Math.max(1, Math.floor(payload.quantity));
  const unitFormatted = formatCLP(payload.unitPrice);
  const totalFormatted = formatCLP(payload.unitPrice * qty);
  let message = `¡Hola, Cocholatte! 🍰

`;
  message += `Me gustaría realizar el siguiente pedido:

`;
  message += `Producto: ${payload.productName}
`;
  message += `Cantidad: ${qty}
`;
  message += `Precio unitario: ${unitFormatted}
`;
  message += `Total referencial: ${totalFormatted}
`;
  if (payload.notes && payload.notes.trim().length > 0) {
    message += `
Observaciones: ${payload.notes.trim()}
`;
  }
  message += `
¿Tienen disponibilidad?`;
  return message;
}
function getWhatsAppLink(phone, message) {
  const normalizedPhone = cleanPhoneNumber(phone);
  if (!normalizedPhone) {
    return "";
  }
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${normalizedPhone}?text=${encodedMessage}`;
}

export { buildWhatsAppOrderMessage as b, getWhatsAppLink as g };
//# sourceMappingURL=whatsapp-zUWhdUUQ.mjs.map
