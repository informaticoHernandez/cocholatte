import type { CostSettings } from '~/types';
import { DEFAULT_COST_SETTINGS } from '~/utils/costCalculator';

export const useCostSettings = () => {
  const supabase = useSupabaseClient<any>();
  const settings = useState<CostSettings>('cost_settings', () => ({ ...DEFAULT_COST_SETTINGS }));
  const isLoading = useState<boolean>('cost_settings_loading', () => false);
  const error = useState<string | null>('cost_settings_error', () => null);

  const fetchCostSettings = async () => {
    isLoading.value = true;
    error.value = null;
    try {
      const { data, error: sbError } = await supabase
        .from('cost_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (sbError) {
        console.warn('Usando configuración de costos por defecto:', sbError.message);
      } else if (data) {
        settings.value = {
          ...DEFAULT_COST_SETTINGS,
          ...(data as any),
          default_hourly_labor_rate: Number(data.default_hourly_labor_rate ?? 4000),
          default_target_margin: Number(data.default_target_margin ?? 30),
          default_waste_percentage: Number(data.default_waste_percentage ?? 5),
          default_energy_cost: Number(data.default_energy_cost ?? 0),
          default_pricing_multiplier: Number(data.default_pricing_multiplier ?? 3),
          default_rounding_rule: Number(data.default_rounding_rule ?? 500) as CostSettings['default_rounding_rule'],
        };
      }
    } catch (err: any) {
      error.value = err.message || 'Error al cargar configuración de costos';
    } finally {
      isLoading.value = false;
    }
  };

  const updateCostSettings = async (payload: Partial<CostSettings>) => {
    isLoading.value = true;
    error.value = null;
    try {
      const record: any = {
        default_hourly_labor_rate: Math.max(0, Math.round(Number(payload.default_hourly_labor_rate ?? settings.value.default_hourly_labor_rate))),
        default_target_margin: Math.min(99, Math.max(0, Number(payload.default_target_margin ?? settings.value.default_target_margin))),
        default_waste_percentage: Math.min(99, Math.max(0, Number(payload.default_waste_percentage ?? settings.value.default_waste_percentage))),
        default_energy_cost: Math.max(0, Math.round(Number(payload.default_energy_cost ?? settings.value.default_energy_cost))),
        default_pricing_method: payload.default_pricing_method ?? settings.value.default_pricing_method,
        default_pricing_multiplier: Math.max(0.1, Number(payload.default_pricing_multiplier ?? settings.value.default_pricing_multiplier)),
        default_rounding_rule: Number(payload.default_rounding_rule ?? settings.value.default_rounding_rule),
        updated_at: new Date().toISOString(),
      };

      let queryResult;
      if (settings.value.id && settings.value.id !== 'default') {
        queryResult = await supabase
          .from('cost_settings')
          .update(record)
          .eq('id', settings.value.id)
          .select()
          .single();
      } else {
        queryResult = await supabase
          .from('cost_settings')
          .insert(record)
          .select()
          .single();
      }

      if (queryResult.error) throw queryResult.error;
      settings.value = queryResult.data as CostSettings;
      return { success: true, data: settings.value };
    } catch (err: any) {
      error.value = err.message || 'No se pudo guardar la configuración de costos';
      return { success: false, error: error.value };
    } finally {
      isLoading.value = false;
    }
  };

  return {
    settings,
    isLoading,
    error,
    fetchCostSettings,
    updateCostSettings,
  };
};
