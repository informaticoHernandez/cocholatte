import type { BaseUnit, MeasurementUnit, UnitGroup } from '~/types';

export interface UnitDefinition {
  unit: MeasurementUnit;
  label: string;
  shortLabel: string;
  group: UnitGroup;
  baseUnit: BaseUnit;
  toBaseFactor: number;
}

export const UNIT_DEFINITIONS: Record<MeasurementUnit, UnitDefinition> = {
  kg: { unit: 'kg', label: 'Kilogramos (kg)', shortLabel: 'kg', group: 'weight', baseUnit: 'g', toBaseFactor: 1000 },
  g: { unit: 'g', label: 'Gramos (g)', shortLabel: 'g', group: 'weight', baseUnit: 'g', toBaseFactor: 1 },
  mg: { unit: 'mg', label: 'Miligramos (mg)', shortLabel: 'mg', group: 'weight', baseUnit: 'g', toBaseFactor: 0.001 },
  L: { unit: 'L', label: 'Litros (L)', shortLabel: 'L', group: 'volume', baseUnit: 'ml', toBaseFactor: 1000 },
  ml: { unit: 'ml', label: 'Mililitros (ml)', shortLabel: 'ml', group: 'volume', baseUnit: 'ml', toBaseFactor: 1 },
  unit: { unit: 'unit', label: 'Unidades', shortLabel: 'un', group: 'unit', baseUnit: 'unit', toBaseFactor: 1 },
};

export const ALL_UNITS: UnitDefinition[] = Object.values(UNIT_DEFINITIONS);

export function getUnitGroup(unit: MeasurementUnit): UnitGroup {
  return UNIT_DEFINITIONS[unit].group;
}

export function getBaseUnit(unit: MeasurementUnit): BaseUnit {
  return UNIT_DEFINITIONS[unit].baseUnit;
}

export function getBaseUnitShortLabel(baseUnit: BaseUnit): string {
  return baseUnit === 'unit' ? 'un' : baseUnit;
}

export function getUnitShortLabel(unit: MeasurementUnit): string {
  return UNIT_DEFINITIONS[unit]?.shortLabel || unit;
}

export function areUnitsCompatible(unitA: MeasurementUnit, unitB: MeasurementUnit): boolean {
  return getUnitGroup(unitA) === getUnitGroup(unitB);
}

export function getCompatibleUnits(unit: MeasurementUnit): UnitDefinition[] {
  const group = getUnitGroup(unit);
  return ALL_UNITS.filter((def) => def.group === group);
}

/**
 * Convierte una cantidad a la unidad base de su grupo:
 * - Peso -> gramos (g)
 * - Volumen -> mililitros (ml)
 * - Unidades -> unidades (unit)
 */
export function toBaseQuantity(quantity: number, unit: MeasurementUnit): number {
  const num = Number(quantity);
  if (!Number.isFinite(num) || num < 0) return 0;
  const def = UNIT_DEFINITIONS[unit];
  if (!def) return 0;
  return num * def.toBaseFactor;
}

/**
 * Convierte una cantidad entre dos unidades del mismo grupo.
 * Lanza un error si las unidades son incompatibles (no asume 1 g = 1 ml).
 */
export function convertUnit(quantity: number, fromUnit: MeasurementUnit, toUnit: MeasurementUnit): number {
  if (!areUnitsCompatible(fromUnit, toUnit)) {
    throw new Error(`No es posible convertir de "${fromUnit}" a "${toUnit}" porque pertenecen a grupos distintos.`);
  }
  const baseQty = toBaseQuantity(quantity, fromUnit);
  return baseQty / UNIT_DEFINITIONS[toUnit].toBaseFactor;
}

/**
 * Calcula el costo por unidad base (g, ml o unidad) manteniendo precisión decimal.
 */
export function calculateBaseUnitCost(
  purchasePrice: number,
  purchaseQuantity: number,
  purchaseUnit: MeasurementUnit
): number {
  const price = Number(purchasePrice);
  const baseQty = toBaseQuantity(purchaseQuantity, purchaseUnit);
  if (!Number.isFinite(price) || price < 0 || baseQty <= 0) return 0;
  return price / baseQty;
}

/**
 * Formatea el costo unitario para visualización legible en CLP.
 * Ejemplos: "$1,50/g", "$280/un", "$1,20/ml"
 */
export function formatUnitCost(unitCost: number, baseUnit: BaseUnit): string {
  const label = getBaseUnitShortLabel(baseUnit);
  if (!Number.isFinite(unitCost) || unitCost <= 0) {
    return `$0/${label}`;
  }
  const hasDecimals = baseUnit !== 'unit' && unitCost < 1000 && Math.abs(unitCost - Math.round(unitCost)) > 0.001;
  const formatted = new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(unitCost);
  return `$${formatted}/${label}`;
}

/**
 * Formatea un monto CLP preservando el signo negativo (útil para ganancias negativas / pérdidas).
 */
export function formatSignedCLP(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return '$0';
  }
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const absFormatted = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  return isNegative ? `-${absFormatted}` : absFormatted;
}

/**
 * Formatea un porcentaje en formato es-CL (ej. "42,5%").
 */
export function formatPercentage(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }
  return `${new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)}%`;
}
