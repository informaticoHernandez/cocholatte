/**
 * Formateador de moneda en pesos chilenos (CLP)
 * Cumple con formato estándar es-CL:
 * - Sin decimales
 * - Separador de miles con punto (.)
 * - Símbolo $
 * Ejemplo: 15000 -> "$15.000"
 */
export function formatCLP(amount: number | string | null | undefined): string {
  const numeric = typeof amount === 'number' ? amount : Number(amount);
  if (isNaN(numeric) || amount === null || amount === undefined) {
    return '$0';
  }

  // Redondear a entero positivo o cero
  const cleanInteger = Math.max(0, Math.round(numeric));

  // Usar Intl.NumberFormat con locale es-CL
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(cleanInteger);
}
