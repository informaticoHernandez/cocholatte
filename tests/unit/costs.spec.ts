import { describe, it, expect } from 'vitest';
import {
  areUnitsCompatible,
  calculateBaseUnitCost,
  convertUnit,
  formatSignedCLP,
  formatUnitCost,
  toBaseQuantity,
} from '~/utils/units';
import {
  calculateMarginPercentage,
  calculatePricingComparison,
  calculateRecipeBreakdown,
  DEFAULT_COST_SETTINGS,
  evaluateProfitabilityStatus,
  roundCommercialPrice,
} from '~/utils/costCalculator';
import type { CartItem, ProductRecipeAssignment, RawMaterial, Recipe } from '~/types';
import { buildMultiProductOrderMessage } from '~/utils/whatsapp';

const makeMaterial = (overrides: Partial<RawMaterial>): RawMaterial => ({
  id: 'mat-1',
  name: 'Harina',
  category: 'Harinas',
  brand: null,
  supplier: null,
  purchase_quantity: 1,
  purchase_unit: 'kg',
  purchase_price: 1500,
  notes: null,
  is_active: true,
  created_at: '',
  updated_at: '',
  ...overrides,
});

const makeRecipe = (overrides: Partial<Recipe>): Recipe => ({
  id: 'rec-1',
  name: 'Torta Chocolate',
  description: null,
  yield_quantity: 1,
  yield_unit: 'torta',
  active_work_minutes: 0,
  hourly_labor_rate: 4000,
  energy_cost: 0,
  packaging_cost: 0,
  waste_percentage: 0,
  target_margin: 30,
  pricing_method: 'margin',
  pricing_multiplier: 3,
  rounding_rule: 500,
  notes: null,
  is_active: true,
  created_at: '',
  updated_at: '',
  ingredients: [],
  additional_costs: [],
  ...overrides,
});

describe('Unidades de medida y conversiones', () => {
  it('convierte kilogramos a gramos y litros a mililitros correctamente', () => {
    expect(toBaseQuantity(1, 'kg')).toBe(1000);
    expect(toBaseQuantity(250, 'g')).toBe(250);
    expect(toBaseQuantity(500, 'mg')).toBe(0.5);
    expect(toBaseQuantity(1, 'L')).toBe(1000);
    expect(toBaseQuantity(250, 'ml')).toBe(250);
    expect(toBaseQuantity(30, 'unit')).toBe(30);
    expect(convertUnit(1.5, 'kg', 'g')).toBe(1500);
    expect(convertUnit(0.5, 'L', 'ml')).toBe(500);
  });

  it('impide conversiones incompatibles entre peso, volumen y unidades', () => {
    expect(areUnitsCompatible('kg', 'g')).toBe(true);
    expect(areUnitsCompatible('L', 'ml')).toBe(true);
    expect(areUnitsCompatible('g', 'ml')).toBe(false);
    expect(areUnitsCompatible('kg', 'unit')).toBe(false);
    expect(() => convertUnit(100, 'g', 'ml')).toThrow();
  });

  it('calcula el costo por unidad base con precisión decimal', () => {
    // 1 kg harina a $1.500 -> $1,50/g
    expect(calculateBaseUnitCost(1500, 1, 'kg')).toBeCloseTo(1.5, 4);
    // 30 huevos a $8.400 -> $280/un
    expect(calculateBaseUnitCost(8400, 30, 'unit')).toBeCloseTo(280, 4);
    // 1 L leche a $1.200 -> $1,20/ml
    expect(calculateBaseUnitCost(1200, 1, 'L')).toBeCloseTo(1.2, 4);
    // 50 cajas a $15.000 -> $300/un
    expect(calculateBaseUnitCost(15000, 50, 'unit')).toBeCloseTo(300, 4);

    expect(formatUnitCost(1.5, 'g')).toContain('1,50/g');
    expect(formatUnitCost(280, 'unit')).toContain('280/un');
  });

  it('formatea CLP con signo negativo cuando hay pérdida', () => {
    expect(formatSignedCLP(-1500)).toBe('-$1.500');
    expect(formatSignedCLP(2400)).toBe('$2.400');
  });
});

describe('Motor de costos de recetas', () => {
  it('calcula el costo total de ingredientes del ejemplo de torta ($10.870)', () => {
    const harina = makeMaterial({ id: 'm1', name: 'Harina', purchase_quantity: 1, purchase_unit: 'kg', purchase_price: 1500 });
    const azucar = makeMaterial({ id: 'm2', name: 'Azúcar', purchase_quantity: 1, purchase_unit: 'kg', purchase_price: 1300 });
    const mantequilla = makeMaterial({ id: 'm3', name: 'Mantequilla', purchase_quantity: 250, purchase_unit: 'g', purchase_price: 2800 });
    const huevos = makeMaterial({ id: 'm4', name: 'Huevos', purchase_quantity: 30, purchase_unit: 'unit', purchase_price: 8400 });
    const chocolate = makeMaterial({ id: 'm5', name: 'Chocolate', purchase_quantity: 1, purchase_unit: 'kg', purchase_price: 11000 });
    const leche = makeMaterial({ id: 'm6', name: 'Leche', purchase_quantity: 1, purchase_unit: 'L', purchase_price: 1200 });
    const crema = makeMaterial({ id: 'm7', name: 'Crema', purchase_quantity: 1, purchase_unit: 'L', purchase_price: 4500 });

    const recipe = makeRecipe({
      ingredients: [
        { id: 'i1', recipe_id: 'rec-1', raw_material_id: 'm1', quantity: 400, unit: 'g', sort_order: 1, raw_material: harina },
        { id: 'i2', recipe_id: 'rec-1', raw_material_id: 'm2', quantity: 300, unit: 'g', sort_order: 2, raw_material: azucar },
        { id: 'i3', recipe_id: 'rec-1', raw_material_id: 'm3', quantity: 250, unit: 'g', sort_order: 3, raw_material: mantequilla },
        { id: 'i4', recipe_id: 'rec-1', raw_material_id: 'm4', quantity: 6, unit: 'unit', sort_order: 4, raw_material: huevos },
        { id: 'i5', recipe_id: 'rec-1', raw_material_id: 'm5', quantity: 300, unit: 'g', sort_order: 5, raw_material: chocolate },
        { id: 'i6', recipe_id: 'rec-1', raw_material_id: 'm6', quantity: 250, unit: 'ml', sort_order: 6, raw_material: leche },
        { id: 'i7', recipe_id: 'rec-1', raw_material_id: 'm7', quantity: 400, unit: 'ml', sort_order: 7, raw_material: crema },
      ],
    });

    const breakdown = calculateRecipeBreakdown(recipe, DEFAULT_COST_SETTINGS);
    expect(Math.round(breakdown.ingredientsCost)).toBe(10870);
    expect(Math.round(breakdown.presentationTotalCost)).toBe(10870);
    expect(breakdown.isComplete).toBe(true);
  });

  it('calcula rendimiento, mano de obra, merma y costos por presentación (caja de 6 brownies)', () => {
    const insumo = makeMaterial({ id: 'm1', purchase_quantity: 1, purchase_unit: 'kg', purchase_price: 9600 });
    const recipe = makeRecipe({
      yield_quantity: 12,
      yield_unit: 'brownies',
      active_work_minutes: 0,
      energy_cost: 0,
      packaging_cost: 300, // Caja para presentación
      waste_percentage: 0,
      ingredients: [
        { id: 'i1', recipe_id: 'rec-1', raw_material_id: 'm1', quantity: 1, unit: 'kg', sort_order: 1, raw_material: insumo },
      ],
    });

    const assignment: Partial<ProductRecipeAssignment> = {
      portion_quantity: 6,
      quantity_factor: 1,
    };

    const breakdown = calculateRecipeBreakdown(recipe, DEFAULT_COST_SETTINGS, assignment);
    expect(breakdown.unitElaborationCost).toBeCloseTo(800, 2);
    // 6 brownies ($4.800) + 1 caja ($300) = $5.100
    expect(breakdown.presentationTotalCost).toBeCloseTo(5100, 2);
  });

  it('calcula mano de obra y merma correctamente (8 hogazas, 2 hrs a $4.000/h)', () => {
    const harina = makeMaterial({ id: 'm1', purchase_quantity: 1, purchase_unit: 'kg', purchase_price: 2000 });
    const recipe = makeRecipe({
      yield_quantity: 8,
      yield_unit: 'hogazas',
      active_work_minutes: 120,
      hourly_labor_rate: 4000,
      energy_cost: 1000,
      packaging_cost: 200,
      waste_percentage: 5,
      ingredients: [
        { id: 'i1', recipe_id: 'rec-1', raw_material_id: 'm1', quantity: 4, unit: 'kg', sort_order: 1, raw_material: harina },
      ],
    });

    const breakdown = calculateRecipeBreakdown(recipe, DEFAULT_COST_SETTINGS);
    expect(breakdown.ingredientsCost).toBeCloseTo(8000, 2);
    expect(breakdown.wasteCost).toBeCloseTo(400, 2); // 5% de 8000
    expect(breakdown.laborCost).toBeCloseTo(8000, 2); // 2h * 4000
    expect(breakdown.totalBatchCost).toBeCloseTo(17400, 2); // 8000 + 400 + 8000 + 1000
    expect(breakdown.unitElaborationCost).toBeCloseTo(2175, 2); // 17400 / 8
    expect(breakdown.presentationTotalCost).toBeCloseTo(2375, 2); // 2175 + 200 empaque
  });

  it('soporta variantes con factor de ingredientes y overrides independientes sin duplicar empaques', () => {
    const harina = makeMaterial({ id: 'm1', purchase_quantity: 1, purchase_unit: 'kg', purchase_price: 2000 });
    const recipe = makeRecipe({
      yield_quantity: 1,
      active_work_minutes: 30,
      hourly_labor_rate: 4000,
      energy_cost: 500,
      packaging_cost: 200,
      waste_percentage: 0,
      ingredients: [
        { id: 'i1', recipe_id: 'rec-1', raw_material_id: 'm1', quantity: 0.5, unit: 'kg', sort_order: 1, raw_material: harina },
      ],
    });

    // Variante grande: factor 1.6 en ingredientes, override empaque $350, override energía $600
    const breakdown = calculateRecipeBreakdown(recipe, DEFAULT_COST_SETTINGS, {
      portion_quantity: 1,
      quantity_factor: 1.6,
      override_packaging_cost: 350,
      override_energy_cost: 600,
    });

    expect(breakdown.ingredientsCost).toBeCloseTo(1600, 2); // 1000 * 1.6
    expect(breakdown.laborCost).toBeCloseTo(2000, 2); // no se escaló por 1.6
    expect(breakdown.energyCost).toBe(600);
    expect(breakdown.directPackagingCost).toBe(350);
    expect(breakdown.presentationTotalCost).toBeCloseTo(4550, 2);
  });

  it('recalcula costos inmediatamente al actualizar el precio de una materia prima', () => {
    const mantequilla = makeMaterial({ id: 'm3', name: 'Mantequilla', purchase_quantity: 250, purchase_unit: 'g', purchase_price: 2800 });
    const recipe = makeRecipe({
      ingredients: [
        { id: 'i1', recipe_id: 'rec-1', raw_material_id: 'm3', quantity: 250, unit: 'g', sort_order: 1, raw_material: mantequilla },
      ],
    });

    const before = calculateRecipeBreakdown(recipe, DEFAULT_COST_SETTINGS);
    expect(before.presentationTotalCost).toBeCloseTo(2800, 2);

    // Sube mantequilla a $3.500
    mantequilla.purchase_price = 3500;
    const after = calculateRecipeBreakdown(recipe, DEFAULT_COST_SETTINGS);
    expect(after.presentationTotalCost).toBeCloseTo(3500, 2);
  });

  it('detecta casos especiales: sin ingredientes, rendimiento 0, costos no registrados, unidad incompatible, material inactivo y doble empaque', () => {
    const emptyRecipe = makeRecipe({ yield_quantity: 0, energy_cost: null, packaging_cost: null, ingredients: [] });
    const b1 = calculateRecipeBreakdown(emptyRecipe, DEFAULT_COST_SETTINGS);
    expect(b1.isComplete).toBe(false);
    expect(b1.energyRecorded).toBe(false);
    expect(b1.packagingRecorded).toBe(false);
    expect(b1.warnings.length).toBeGreaterThanOrEqual(3);

    const caja = makeMaterial({ id: 'm-box', name: 'Caja', category: 'Empaques', purchase_quantity: 10, purchase_unit: 'unit', purchase_price: 3000, is_active: false });
    const dupPackRecipe = makeRecipe({
      packaging_cost: 300,
      ingredients: [
        { id: 'i1', recipe_id: 'rec-1', raw_material_id: 'm-box', quantity: 1, unit: 'unit', sort_order: 1, raw_material: caja },
      ],
    });
    const b2 = calculateRecipeBreakdown(dupPackRecipe, DEFAULT_COST_SETTINGS);
    expect(b2.warnings.some((w) => w.includes('duplicarlo'))).toBe(true);
    expect(b2.warnings.some((w) => w.includes('desactivada'))).toBe(true);

    const leche = makeMaterial({ id: 'm-milk', name: 'Leche', purchase_quantity: 1, purchase_unit: 'L', purchase_price: 1200 });
    const badUnitRecipe = makeRecipe({
      ingredients: [
        { id: 'i1', recipe_id: 'rec-1', raw_material_id: 'm-milk', quantity: 200, unit: 'g', sort_order: 1, raw_material: leche },
      ],
    });
    const b3 = calculateRecipeBreakdown(badUnitRecipe, DEFAULT_COST_SETTINGS);
    expect(b3.lines[0]?.incompatibleUnit).toBe(true);
    expect(b3.isComplete).toBe(false);
  });
});

describe('Métodos de fijación de precios, redondeo y rentabilidad', () => {
  it('aplica redondeo comercial hacia arriba correctamente', () => {
    expect(roundCommercialPrice(6247, 1)).toBe(6247);
    expect(roundCommercialPrice(6247, 100)).toBe(6300);
    expect(roundCommercialPrice(6247, 500)).toBe(6500);
    expect(roundCommercialPrice(6247, 1000)).toBe(7000);
  });

  it('compara margen, recargo y multiplicador correctamente', () => {
    const comp = calculatePricingComparison(10000, 4000, {
      targetMargin: 30,
      markupPercentage: 30,
      multiplier: 3,
      roundingRule: 100,
      selectedMethod: 'margin',
    });

    // Margen 30% sobre $10.000 -> $14.285,71 -> redondeo $100 -> $14.300
    expect(comp.marginMethod.rawPrice).toBeCloseTo(14285.71, 1);
    expect(comp.marginMethod.suggestedPrice).toBe(14300);
    expect(comp.marginMethod.effectiveMargin).toBeGreaterThan(30);

    // Recargo 30% sobre $10.000 -> $13.000 (margen real ~23.08%)
    expect(comp.markupMethod.suggestedPrice).toBe(13000);
    expect(comp.markupMethod.effectiveMargin).toBeCloseTo(23.08, 1);

    // Multiplicador 3x sobre $4.000 ingredientes -> $12.000 (cubre costo de $10.000)
    expect(comp.multiplierMethod.suggestedPrice).toBe(12000);
    expect(comp.multiplierMethod.coversFullCost).toBe(true);
  });

  it('advierte si el multiplicador de ingredientes no cubre el costo completo', () => {
    const comp = calculatePricingComparison(10000, 3000, {
      multiplier: 2.5,
      roundingRule: 100,
      selectedMethod: 'multiplier',
    });
    // 3000 * 2.5 = 7500 < 10000
    expect(comp.multiplierMethod.suggestedPrice).toBe(7500);
    expect(comp.multiplierMethod.coversFullCost).toBe(false);
  });

  it('detecta estados de rentabilidad incluyendo pérdidas', () => {
    expect(evaluateProfitabilityStatus(4000, 2300, 30, true).status).toBe('target_met');
    expect(evaluateProfitabilityStatus(3000, 2300, 30, true).status).toBe('below_target');
    expect(evaluateProfitabilityStatus(15000, 16500, 30, true).status).toBe('loss');
    expect(evaluateProfitabilityStatus(4000, null, 30, true).status).toBe('unconfigured');
    expect(evaluateProfitabilityStatus(4000, 2300, 30, false).status).toBe('incomplete');
    expect(calculateMarginPercentage(15000, 16500)).toBeCloseTo(-10, 1);
  });

  it('integra precios sugeridos independientes por variante (Hogaza Mediana y Grande)', () => {
    const medianaPricing = calculatePricingComparison(2300, 1100, {
      targetMargin: 30,
      roundingRule: 500,
      selectedMethod: 'margin',
    });
    const grandePricing = calculatePricingComparison(4100, 1900, {
      targetMargin: 30,
      roundingRule: 500,
      selectedMethod: 'margin',
    });

    // 2300 / 0.7 = 3285.7 -> redondeo $500 -> $3.500
    expect(medianaPricing.recommendedPrice).toBe(3500);
    // 4100 / 0.7 = 5857.1 -> redondeo $500 -> $6.000
    expect(grandePricing.recommendedPrice).toBe(6000);
  });

  it('evita sobrescribir el precio publicado por 0 cuando una receta queda sin ingredientes', () => {
    const invalidRecipe = makeRecipe({ ingredients: [] });
    const breakdown = calculateRecipeBreakdown(invalidRecipe, DEFAULT_COST_SETTINGS);
    const pricing = calculatePricingComparison(
      breakdown.presentationTotalCost,
      breakdown.presentationIngredientsCost,
      { targetMargin: 30, roundingRule: 500, selectedMethod: 'margin' }
    );
    const lastValidPublishedPrice = 4500;
    const nextPrice = pricing.recommendedPrice > 0 ? pricing.recommendedPrice : lastValidPublishedPrice;

    expect(pricing.recommendedPrice).toBe(0);
    expect(nextPrice).toBe(4500);
  });

  it('actualiza subtotales, total y mensaje de WhatsApp cuando cambia el precio de un producto en carrito', () => {
    const cartItem: CartItem = {
      id: 'p1__v1',
      product_id: 'p1',
      variant_id: 'v1',
      name: 'Hogaza de masa madre',
      variant_name: 'Mediana',
      slug: 'hogaza-masa-madre',
      price: 3500, // precio anterior guardado en localStorage
      quantity: 2,
      availability: 'available',
      is_active: true,
    };

    // Simula cambio de precio en Supabase tras actualización por receta (3500 -> 4000)
    const dbCurrentPrice = 4000;
    expect(cartItem.price).not.toBe(dbCurrentPrice);
    cartItem.price = dbCurrentPrice;

    const msg = buildMultiProductOrderMessage({ items: [cartItem] });
    expect(msg).toContain('Tamaño: Mediana');
    expect(msg).toContain('Precio unitario: $4.000');
    expect(msg).toContain('Subtotal: $8.000');
    expect(msg).toContain('Total referencial: $8.000');
  });
});
