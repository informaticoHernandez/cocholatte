import type {
  CostSettings,
  IngredientCostLine,
  PricingComparison,
  PricingMethod,
  ProductRecipeAssignment,
  ProfitabilityStatus,
  Recipe,
  RecipeCostBreakdown,
  RoundingRule,
} from '~/types';
import { areUnitsCompatible, calculateBaseUnitCost, getBaseUnit, toBaseQuantity } from '~/utils/units';

export const DEFAULT_COST_SETTINGS: CostSettings = {
  id: 'default',
  default_hourly_labor_rate: 4000,
  default_target_margin: 30,
  default_waste_percentage: 5,
  default_energy_cost: 0,
  default_pricing_method: 'margin',
  default_pricing_multiplier: 3,
  default_rounding_rule: 500,
  updated_at: '',
};

/**
 * Redondeo comercial hacia arriba según la regla configurada.
 * - rule = 1: pesos enteros (sin redondeo comercial adicional)
 * - rule = 100 / 500 / 1000: redondeo hacia arriba al múltiplo más cercano
 */
export function roundCommercialPrice(rawPrice: number, rule: RoundingRule = 500): number {
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) return 0;
  if (rule <= 1) {
    return Math.round(rawPrice);
  }
  return Math.ceil(rawPrice / rule) * rule;
}

/**
 * Calcula el margen real sobre el precio de venta: (venta - costo) / venta * 100
 */
export function calculateMarginPercentage(salePrice: number, cost: number): number {
  if (!Number.isFinite(salePrice) || salePrice <= 0) return 0;
  return ((salePrice - cost) / salePrice) * 100;
}

/**
 * Motor centralizado de cálculo de costos de una receta (y opcionalmente de una asignación a producto/variante).
 * Mantiene precisión decimal en todos los cálculos intermedios.
 */
export function calculateRecipeBreakdown(
  recipe: Recipe,
  settings: CostSettings = DEFAULT_COST_SETTINGS,
  assignment?: Partial<ProductRecipeAssignment> | null
): RecipeCostBreakdown {
  const warnings: string[] = [];

  const yieldQuantity = Number(recipe.yield_quantity) || 0;
  const portionQuantity = Number(assignment?.portion_quantity ?? 1) || 1;
  const quantityFactor = Number(assignment?.quantity_factor ?? 1) || 1;

  if (yieldQuantity <= 0) {
    warnings.push('El rendimiento de la receta debe ser mayor que cero.');
  }

  const rawIngredients = recipe.ingredients || [];
  if (rawIngredients.length === 0) {
    warnings.push('La receta aún no tiene ingredientes registrados.');
  }

  let ingredientsCost = 0;
  let packagingIngredientsCost = 0;
  const lines: IngredientCostLine[] = [];

  for (const ing of rawIngredients) {
    const mat = ing.raw_material;
    if (!mat) {
      warnings.push('Hay un ingrediente sin materia prima vinculada.');
      continue;
    }

    const compatible = areUnitsCompatible(ing.unit, mat.purchase_unit);
    const baseUnit = getBaseUnit(mat.purchase_unit);
    const isPackaging = (mat.category || '').trim().toLowerCase() === 'empaques';
    const isInactiveMaterial = mat.is_active === false;

    if (isInactiveMaterial) {
      warnings.push(`La materia prima "${mat.name}" está desactivada.`);
    }

    if (!compatible) {
      warnings.push(`Unidad incompatible en "${mat.name}" (${ing.unit} vs ${mat.purchase_unit}).`);
      lines.push({
        rawMaterialId: mat.id,
        name: mat.name,
        category: mat.category,
        quantity: Number(ing.quantity) || 0,
        unit: ing.unit,
        baseUnit,
        unitCost: 0,
        totalCost: 0,
        isPackaging,
        isInactiveMaterial,
        incompatibleUnit: true,
      });
      continue;
    }

    const unitCost = calculateBaseUnitCost(mat.purchase_price, mat.purchase_quantity, mat.purchase_unit);
    // El factor de proporcionalidad aplica sobre ingredientes alimentarios de la preparación (no duplica empaques)
    const effectiveQuantity = (Number(ing.quantity) || 0) * (isPackaging ? 1 : quantityFactor);
    const baseQty = toBaseQuantity(effectiveQuantity, ing.unit);
    const lineCost = baseQty * unitCost;

    ingredientsCost += lineCost;
    if (isPackaging) {
      packagingIngredientsCost += lineCost;
    }

    lines.push({
      rawMaterialId: mat.id,
      name: mat.name,
      category: mat.category,
      quantity: effectiveQuantity,
      unit: ing.unit,
      baseUnit,
      unitCost,
      totalCost: lineCost,
      isPackaging,
      isInactiveMaterial,
      incompatibleUnit: false,
    });
  }

  // Merma: se aplica únicamente sobre ingredientes sujetos a desperdicio (excluyendo empaques)
  const wastePercentage =
    recipe.waste_percentage !== null && recipe.waste_percentage !== undefined
      ? Number(recipe.waste_percentage)
      : Number(settings.default_waste_percentage ?? 0);

  const safeWastePct = Math.min(99.99, Math.max(0, wastePercentage));
  const wasteBaseCost = Math.max(0, ingredientsCost - packagingIngredientsCost);
  const wasteCost = wasteBaseCost * (safeWastePct / 100);

  // Mano de obra: tiempo activo en minutos * tarifa por hora
  const activeWorkMinutes =
    assignment?.override_active_work_minutes !== null && assignment?.override_active_work_minutes !== undefined
      ? Number(assignment.override_active_work_minutes)
      : Number(recipe.active_work_minutes || 0);

  const hourlyLaborRate =
    recipe.hourly_labor_rate !== null && recipe.hourly_labor_rate !== undefined
      ? Number(recipe.hourly_labor_rate)
      : Number(settings.default_hourly_labor_rate || 0);

  const laborCost = (Math.max(0, activeWorkMinutes) / 60) * Math.max(0, hourlyLaborRate);

  // Electricidad y gas: diferenciar null (no registrado) de 0 (explícitamente $0)
  const rawEnergy =
    assignment?.override_energy_cost !== null && assignment?.override_energy_cost !== undefined
      ? assignment.override_energy_cost
      : recipe.energy_cost;

  const energyRecorded = rawEnergy !== null && rawEnergy !== undefined;
  const energyCost = energyRecorded ? Math.max(0, Number(rawEnergy)) : 0;

  if (!energyRecorded) {
    warnings.push('El costo de electricidad y gas aún no ha sido registrado.');
  }

  // Costos adicionales separados por alcance (preparación completa vs presentación vendida)
  const additionalCosts = recipe.additional_costs || [];
  let batchAdditionalCosts = 0;
  let presentationAdditionalCosts = 0;

  for (const item of additionalCosts) {
    const amount = Math.max(0, Number(item.amount) || 0);
    if (item.cost_scope === 'presentation') {
      presentationAdditionalCosts += amount;
    } else {
      batchAdditionalCosts += amount;
    }
  }

  if (assignment?.override_other_cost !== null && assignment?.override_other_cost !== undefined) {
    presentationAdditionalCosts += Math.max(0, Number(assignment.override_other_cost));
  }

  // Empaque específico por presentación
  const rawPackaging =
    assignment?.override_packaging_cost !== null && assignment?.override_packaging_cost !== undefined
      ? assignment.override_packaging_cost
      : recipe.packaging_cost;

  const directPackagingRecorded = rawPackaging !== null && rawPackaging !== undefined;
  const directPackagingCost = directPackagingRecorded ? Math.max(0, Number(rawPackaging)) : 0;
  const packagingRecorded = directPackagingRecorded || packagingIngredientsCost > 0;

  if (packagingIngredientsCost > 0 && directPackagingCost > 0) {
    warnings.push('Tienes empaques registrados tanto en ingredientes como en costo directo de empaque. Verifica no duplicarlo.');
  } else if (!packagingRecorded) {
    warnings.push('El costo de empaque aún no ha sido registrado.');
  }

  // Totales de preparación y presentación
  const totalBatchCost = ingredientsCost + wasteCost + laborCost + energyCost + batchAdditionalCosts;
  const unitElaborationCost = yieldQuantity > 0 ? totalBatchCost / yieldQuantity : 0;
  const presentationIngredientsCost = yieldQuantity > 0 ? (ingredientsCost / yieldQuantity) * portionQuantity : 0;
  const presentationTotalCost = unitElaborationCost * portionQuantity + directPackagingCost + presentationAdditionalCosts;

  const hasFatalIssue = yieldQuantity <= 0 || rawIngredients.length === 0 || lines.some((l) => l.incompatibleUnit);
  const isComplete = !hasFatalIssue && energyRecorded && packagingRecorded;

  return {
    ingredientsCost,
    packagingIngredientsCost,
    wasteBaseCost,
    wastePercentage: safeWastePct,
    wasteCost,
    activeWorkMinutes,
    hourlyLaborRate,
    laborCost,
    energyCost,
    energyRecorded,
    batchAdditionalCosts,
    presentationAdditionalCosts,
    directPackagingCost,
    packagingRecorded,
    totalBatchCost,
    yieldQuantity,
    unitElaborationCost,
    portionQuantity,
    quantityFactor,
    presentationIngredientsCost,
    presentationTotalCost,
    lines,
    warnings,
    isComplete,
  };
}

/**
 * Calcula los tres métodos de fijación de precio y devuelve una comparativa completa.
 */
export function calculatePricingComparison(
  presentationTotalCost: number,
  presentationIngredientsCost: number,
  options: {
    targetMargin?: number | null;
    markupPercentage?: number | null;
    multiplier?: number | null;
    roundingRule?: RoundingRule | null;
    selectedMethod?: PricingMethod | null;
  } = {},
  settings: CostSettings = DEFAULT_COST_SETTINGS
): PricingComparison {
  const cost = Math.max(0, Number(presentationTotalCost) || 0);
  const ingCost = Math.max(0, Number(presentationIngredientsCost) || 0);

  const rawTargetMargin =
    options.targetMargin !== null && options.targetMargin !== undefined
      ? Number(options.targetMargin)
      : Number(settings.default_target_margin ?? 30);
  const targetMargin = Math.min(99, Math.max(0, Number.isFinite(rawTargetMargin) ? rawTargetMargin : 30));

  const markupPercentage =
    options.markupPercentage !== null && options.markupPercentage !== undefined
      ? Math.max(0, Number(options.markupPercentage))
      : targetMargin;

  const rawMultiplier =
    options.multiplier !== null && options.multiplier !== undefined
      ? Number(options.multiplier)
      : Number(settings.default_pricing_multiplier ?? 3);
  const multiplier = Number.isFinite(rawMultiplier) && rawMultiplier > 0 ? rawMultiplier : 3;

  const roundingRule: RoundingRule = (options.roundingRule ?? settings.default_rounding_rule ?? 500) as RoundingRule;
  const selectedMethod: PricingMethod = options.selectedMethod ?? settings.default_pricing_method ?? 'margin';

  // Método 1: Costo completo / (1 - margen / 100)
  const marginRawPrice = targetMargin < 100 ? cost / (1 - targetMargin / 100) : 0;
  const marginSuggested = roundCommercialPrice(marginRawPrice, roundingRule);
  const marginProfit = marginSuggested - cost;
  const marginEffective = calculateMarginPercentage(marginSuggested, cost);

  // Método 2: Recargo sobre el costo: costo * (1 + recargo / 100)
  const markupRawPrice = cost * (1 + markupPercentage / 100);
  const markupSuggested = roundCommercialPrice(markupRawPrice, roundingRule);
  const markupProfit = markupSuggested - cost;
  const markupEffective = calculateMarginPercentage(markupSuggested, cost);

  // Método 3: Multiplicador de ingredientes: ingredientes * multiplicador
  const multiplierRawPrice = ingCost * multiplier;
  const multiplierSuggested = roundCommercialPrice(multiplierRawPrice, roundingRule);
  const multiplierProfit = multiplierSuggested - cost;
  const multiplierEffective = calculateMarginPercentage(multiplierSuggested, cost);
  const coversFullCost = multiplierSuggested >= cost;

  let recommendedPrice = marginSuggested;
  let recommendedEffectiveMargin = marginEffective;
  let recommendedEstimatedProfit = marginProfit;

  if (selectedMethod === 'markup') {
    recommendedPrice = markupSuggested;
    recommendedEffectiveMargin = markupEffective;
    recommendedEstimatedProfit = markupProfit;
  } else if (selectedMethod === 'multiplier') {
    recommendedPrice = multiplierSuggested;
    recommendedEffectiveMargin = multiplierEffective;
    recommendedEstimatedProfit = multiplierProfit;
  }

  return {
    marginMethod: {
      targetMargin,
      rawPrice: marginRawPrice,
      suggestedPrice: marginSuggested,
      effectiveMargin: marginEffective,
      estimatedProfit: marginProfit,
    },
    markupMethod: {
      markupPercentage,
      rawPrice: markupRawPrice,
      suggestedPrice: markupSuggested,
      effectiveMargin: markupEffective,
      estimatedProfit: markupProfit,
    },
    multiplierMethod: {
      multiplier,
      rawPrice: multiplierRawPrice,
      suggestedPrice: multiplierSuggested,
      effectiveMargin: multiplierEffective,
      estimatedProfit: multiplierProfit,
      coversFullCost,
    },
    selectedMethod,
    recommendedPrice,
    recommendedEffectiveMargin,
    recommendedEstimatedProfit,
  };
}

/**
 * Clasifica el estado de rentabilidad de un producto/variante.
 */
export function evaluateProfitabilityStatus(
  currentSalePrice: number,
  presentationTotalCost: number | null,
  targetMargin: number,
  isComplete = true
): { status: ProfitabilityStatus; label: string } {
  if (presentationTotalCost === null || !Number.isFinite(presentationTotalCost)) {
    return { status: 'unconfigured', label: 'Sin costos configurados' };
  }

  if (currentSalePrice < presentationTotalCost) {
    return { status: 'loss', label: 'Por debajo del costo' };
  }

  if (!isComplete) {
    return { status: 'incomplete', label: 'Costos incompletos' };
  }

  const margin = calculateMarginPercentage(currentSalePrice, presentationTotalCost);
  if (margin + 0.01 >= targetMargin) {
    return { status: 'target_met', label: 'Alcanza margen objetivo' };
  }

  return { status: 'below_target', label: 'Bajo margen objetivo' };
}
