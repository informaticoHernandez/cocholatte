import { computed } from 'vue';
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
  logo_path: null,
  favicon_path: null,
  updated_at: new Date().toISOString(),
};

export const useSiteSettings = () => {
  const supabase = useSupabaseClient();
  const settings = useState<SiteSettings>('site_settings', () => defaultSettings);
  const isLoading = useState<boolean>('site_settings_loading', () => false);
  const error = useState<string | null>('site_settings_error', () => null);

  // Getters centralizados con fallback a recursos predeterminados
  const siteLogo = computed(() => {
    return settings.value?.logo_path || '/images/logo-cocholatte.svg';
  });

  const siteFavicon = computed(() => {
    return settings.value?.favicon_path || '/favicon.svg';
  });

  const siteSeoImage = computed(() => {
    return settings.value?.seo_image_path || '/images/hero-pastry.svg';
  });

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
      const payload: any = {
        ...newSettings,
        updated_at: new Date().toISOString(),
      };
      if (settings.value.id && settings.value.id !== 'default') {
        payload.id = settings.value.id;
      }

      const { data, error: sbError } = await supabase
        .from('site_settings')
        .upsert(payload)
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

  /**
   * Sube una imagen al bucket público 'site' dentro de una subcarpeta organizada
   */
  const uploadSiteImage = async (file: File, folder: string): Promise<{ success: boolean; url?: string; error?: string }> => {
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
      const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
      const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const filePath = `${cleanFolder}/${uniqueSuffix}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('site')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('site')
        .getPublicUrl(filePath);

      return { success: true, url: publicUrlData.publicUrl };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    settings,
    siteLogo,
    siteFavicon,
    siteSeoImage,
    isLoading,
    error,
    fetchSettings,
    updateSettings,
    uploadSiteImage,
  };
};
