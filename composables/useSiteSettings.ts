import type { SiteSettings } from '~/types';

const defaultSettings: SiteSettings = {
  id: 'default',
  business_name: 'Cocholatte Repostero',
  whatsapp_number: '56912345678',
  instagram_url: 'https://instagram.com/cocholatte',
  facebook_url: null,
  contact_email: 'contacto@cocholatte.cl',
  business_hours: 'Lunes a Sábado de 10:00 a 19:00 hrs',
  location: 'Rancagua, Región de O\'Higgins, Chile',
  delivery_information: 'Entregas a coordinar con 48 hrs de anticipación.',
  seo_title: 'Cocholatte Repostero — Repostería Artesanal con Amor',
  seo_description: 'Catálogo de repostería artesanal con amor. Tortas, brownies, cupcakes y más.',
  seo_image_path: '/images/hero-pastry.svg',
  updated_at: new Date().toISOString(),
};

export const useSiteSettings = () => {
  const supabase = useSupabaseClient();
  const settings = useState<SiteSettings>('site_settings', () => defaultSettings);
  const isLoading = useState<boolean>('site_settings_loading', () => false);
  const error = useState<string | null>('site_settings_error', () => null);

  const fetchSettings = async () => {
    isLoading.value = true;
    error.value = null;
    try {
      const { data, error: sbError } = await supabase
        .from('site_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (sbError) {
        console.warn('Usando configuración por defecto:', sbError.message);
      } else if (data) {
        settings.value = data as SiteSettings;
      }
    } catch (err: any) {
      error.value = err.message || 'Error cargando configuración';
    } finally {
      isLoading.value = false;
    }
  };

  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    isLoading.value = true;
    error.value = null;
    try {
      const { data, error: sbError } = await supabase
        .from('site_settings')
        .upsert({
          id: settings.value.id !== 'default' ? settings.value.id : undefined,
          ...newSettings,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (sbError) throw sbError;
      settings.value = data as SiteSettings;
      return { success: true, data };
    } catch (err: any) {
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };

  return {
    settings,
    isLoading,
    error,
    fetchSettings,
    updateSettings,
  };
};
