import { describe, it, expect } from 'vitest';
import { formatCLP } from '~/utils/currency';

describe('formatCLP — Formato de moneda para Chile', () => {
  it('formatea correctamente números enteros estándar', () => {
    const formatted = formatCLP(15000);
    // Debe contener el signo $ y punto de miles (o formato estándar es-CL)
    expect(formatted).toMatch(/\$15\.000/);
  });

  it('formatea montos grandes con múltiples separadores de miles', () => {
    const formatted = formatCLP(1250000);
    expect(formatted).toMatch(/\$1\.250\.000/);
  });

  it('redondea montos decimales al entero más cercano', () => {
    const formatted = formatCLP(24990.7);
    expect(formatted).toMatch(/\$24\.991/);
  });

  it('maneja valores 0, null o indefinidos sin lanzar excepciones', () => {
    expect(formatCLP(0)).toMatch(/\$0/);
    expect(formatCLP(null)).toBe('$0');
    expect(formatCLP(undefined)).toBe('$0');
    expect(formatCLP('invalido')).toBe('$0');
  });

  it('evita montos negativos forzándolos a cero', () => {
    expect(formatCLP(-5000)).toMatch(/\$0/);
  });
});
