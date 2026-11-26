import { u as useSupabaseClient } from './useSupabaseClient-DJk5LJy-.mjs';
import { a as useState } from './server.mjs';

const defaultSettings = {
  id: "default",
  business_name: "Cocholatte Repostero",
  whatsapp_number: "56912345678",
  instagram_url: "https://instagram.com/cocholatte",
  facebook_url: null,
  contact_email: "contacto@cocholatte.cl",
  business_hours: "Lunes a Sábado de 10:00 a 19:00 hrs",
  location: "Rancagua, Región de O'Higgins, Chile",
  delivery_information: "Entregas a coordinar con 48 hrs de anticipación.",
  seo_title: "Cocholatte Repostero — Repostería Artesanal con Amor",
  seo_description: "Catálogo de repostería artesanal con amor. Tortas, brownies, cupcakes y más.",
  seo_image_path: "/images/hero-pastry.svg",
  updated_at: (/* @__PURE__ */ new Date()).toISOString()
};
const useSiteSettings = () => {
  const supabase = useSupabaseClient();
  const settings = useState("site_settings", () => defaultSettings);
  const isLoading = useState("site_settings_loading", () => false);
  const error = useState("site_settings_error", () => null);
  const fetchSettings = async () => {
    isLoading.value = true;
    error.value = null;
    try {
      const { data, error: sbError } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
      if (sbError) {
        console.warn("Usando configuración por defecto:", sbError.message);
      } else if (data) {
        settings.value = data;
      }
    } catch (err) {
      error.value = err.message || "Error cargando configuración";
    } finally {
      isLoading.value = false;
    }
  };
  const updateSettings = async (newSettings) => {
    isLoading.value = true;
    error.value = null;
    try {
      const { data, error: sbError } = await supabase.from("site_settings").upsert({
        id: settings.value.id !== "default" ? settings.value.id : void 0,
        ...newSettings,
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      }).select().single();
      if (sbError) throw sbError;
      settings.value = data;
      return { success: true, data };
    } catch (err) {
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
    updateSettings
  };
};

export { useSiteSettings as u };
//# sourceMappingURL=useSiteSettings-B7hCZIPh.mjs.map
