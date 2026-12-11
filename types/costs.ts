export type MeasurementUnit = 'kg' | 'g' | 'mg' | 'L' | 'ml' | 'unit';
export type UnitGroup = 'weight' | 'volume' | 'unit';
export type BaseUnit = 'g' | 'ml' | 'unit';

export type PricingMethod = 'margin' | 'markup' | 'multiplier';
export type PricingMode = 'manual' | 'recipe';
export type RoundingRule = 1 | 100 | 500 | 1000;
export type AdditionalCostScope = 'batch' | 'presentation';
export type ProfitabilityStatus = 'target_met' | 'below_target' | 'loss' | 'unconfigured' | 'incomplete';

export const RAW_MATERIAL_CATEGORIES = [
  'Harinas',
  'Azúcares',
  'Lácteos',
  'Huevos',
  'Chocolates',
  'Frutas',
  'Levaduras',
  'Decoraciones',
  'Aceites y grasas',
  'Semillas',
  'Empaques',
  'Otros',
] as const;

export interface RawMaterial {
  id: string;
  name: string;
  category: string;
  brand: string | null;
  supplier: string | null;
  purchase_quantity: number;
  purchase_unit: MeasurementUnit;
  purchase_price: number;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RawMaterialPriceHistory {
  id: string;
  raw_material_id: string;
  previous_purchase_price: number;
  new_purchase_price: number;
  previous_purchase_quantity: number;
  new_purchase_quantity: number;
  previous_purchase_unit: MeasurementUnit;
  new_purchase_unit: MeasurementUnit;
  previous_unit_cost: number | null;
  new_unit_cost: number | null;
  changed_by: string | null;
  created_at: string;
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  raw_material_id: string;
  quantity: number;
  unit: MeasurementUnit;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  // Joined relation
  raw_material?: RawMaterial;
}

export interface RecipeAdditionalCost {
  id: string;
  recipe_id: string;
  name: string;
  amount: number;
  cost_scope: AdditionalCostScope;
  created_at?: string;
  updated_at?: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string | null;
  yield_quantity: number;
  yield_unit: string;
  active_work_minutes: number;
  hourly_labor_rate: number | null;
  energy_cost: number | null;
  packaging_cost: number | null;
  waste_percentage: number | null;
  target_margin: number | null;
  pricing_method: PricingMethod;
  pricing_multiplier: number | null;
  rounding_rule: RoundingRule;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined relations
  ingredients?: RecipeIngredient[];
  additional_costs?: RecipeAdditionalCost[];
}

export interface ProductRecipeAssignment {
  id: string;
  product_id: string;
  variant_id: string | null;
  recipe_id: string;
  pricing_mode: PricingMode;
  auto_update_price: boolean;
  portion_quantity: number;
  quantity_factor: number;
  override_active_work_minutes: number | null;
  override_energy_cost: number | null;
  override_packaging_cost: number | null;
  override_other_cost: number | null;
  created_at?: string;
  updated_at?: string;
  // Joined relation
  recipe?: Recipe;
}

export interface ProductPriceHistory {
  id: string;
  product_id: string;
  variant_id: string | null;
  previous_price: number;
  new_price: number;
  source: 'manual_apply' | 'recipe_save' | 'auto_update';
  recipe_id: string | null;
  changed_by: string | null;
  created_at: string;
}

export interface CostSettings {
  id: string;
  default_hourly_labor_rate: number;
  default_target_margin: number;
  default_waste_percentage: number;
  default_energy_cost: number;
  default_pricing_method: PricingMethod;
  default_pricing_multiplier: number;
  default_rounding_rule: RoundingRule;
  updated_at: string;
}

export interface IngredientCostLine {
  rawMaterialId: string;
  name: string;
  category: string;
  quantity: number;
  unit: MeasurementUnit;
  baseUnit: BaseUnit;
  unitCost: number;
  totalCost: number;
  isPackaging: boolean;
  isInactiveMaterial: boolean;
  incompatibleUnit: boolean;
}

export interface RecipeCostBreakdown {
  ingredientsCost: number;
  packagingIngredientsCost: number;
  wasteBaseCost: number;
  wastePercentage: number;
  wasteCost: number;
  activeWorkMinutes: number;
  hourlyLaborRate: number;
  laborCost: number;
  energyCost: number;
  energyRecorded: boolean;
  batchAdditionalCosts: number;
  presentationAdditionalCosts: number;
  directPackagingCost: number;
  packagingRecorded: boolean;
  totalBatchCost: number;
  yieldQuantity: number;
  unitElaborationCost: number;
  portionQuantity: number;
  quantityFactor: number;
  presentationIngredientsCost: number;
  presentationTotalCost: number;
  lines: IngredientCostLine[];
  warnings: string[];
  isComplete: boolean;
}

export interface PricingComparison {
  marginMethod: {
    targetMargin: number;
    rawPrice: number;
    suggestedPrice: number;
    effectiveMargin: number;
    estimatedProfit: number;
  };
  markupMethod: {
    markupPercentage: number;
    rawPrice: number;
    suggestedPrice: number;
    effectiveMargin: number;
    estimatedProfit: number;
  };
  multiplierMethod: {
    multiplier: number;
    rawPrice: number;
    suggestedPrice: number;
    effectiveMargin: number;
    estimatedProfit: number;
    coversFullCost: boolean;
  };
  selectedMethod: PricingMethod;
  recommendedPrice: number;
  recommendedEffectiveMargin: number;
  recommendedEstimatedProfit: number;
}

export interface ProfitabilityRow {
  key: string;
  productId: string;
  productName: string;
  categoryId: string;
  categoryName: string;
  variantId: string | null;
  variantName: string | null;
  hasVariants: boolean;
  isActive: boolean;
  assignment: ProductRecipeAssignment | null;
  recipe: Recipe | null;
  breakdown: RecipeCostBreakdown | null;
  pricing: PricingComparison | null;
  currentSalePrice: number;
  ingredientsCost: number | null;
  totalElaborationCost: number | null;
  suggestedPrice: number | null;
  priceDifference: number | null;
  pricingMode: PricingMode;
  autoUpdatePrice: boolean;
  estimatedProfit: number | null;
  currentMargin: number | null;
  targetMargin: number;
  status: ProfitabilityStatus;
  statusLabel: string;
}
