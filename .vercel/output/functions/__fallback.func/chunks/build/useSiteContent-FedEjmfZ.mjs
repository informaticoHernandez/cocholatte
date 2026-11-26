import { u as useSupabaseClient } from './useSupabaseClient-DJk5LJy-.mjs';
import { a as useState } from './server.mjs';

const defaultContents = {
  hero: {
    id: "sc1",
    section_key: "hero",
    title: "Momentos dulces, hechos con amor.",
    subtitle: "Descubre nuestras delicias artesanales, preparadas especialmente para ti y tus momentos más especiales.",
    description: "Pastelería boutique con ingredientes selectos y dedicación en cada detalle.",
    image_path: "/images/seed/torta-chocolate.svg",
    button_text: "Descubre nuestras delicias",
    additional_data: { badge: "Repostería Artesanal", floating_note: "100% Hecho a Mano" },
    updated_at: (/* @__PURE__ */ new Date()).toISOString()
  },
  about: {
    id: "sc2",
    section_key: "about",
    title: "Nuestra Pasión Pastelera",
    subtitle: "El arte de endulzar cada celebración con dedicación y calidez",
    description: "En Cocholatte Repostero creemos que cada momento especial merece un postre memorable. Nacimos como un emprendimiento enfocado en rescatar el sabor auténtico de la pastelería hecha en casa, combinándolo con técnicas modernas de decoración y los más finos ingredientes. Cada receta se hornea con amor y atención al más mínimo detalle.",
    image_path: "/images/seed/cupcakes-vainilla.svg",
    button_text: "Conoce más",
    additional_data: {},
    updated_at: (/* @__PURE__ */ new Date()).toISOString()
  },
  orders_info: {
    id: "sc3",
    section_key: "orders_info",
    title: "Información de Pedidos y Entregas",
    subtitle: "Todo lo que necesitas saber para encargar tus delicias",
    description: "Para garantizar la frescura y máxima calidad de nuestros productos horneados, todos los pedidos se coordinan de forma personalizada con anticipación.",
    image_path: null,
    button_text: null,
    additional_data: {
      anticipation: "Coordinar con al menos 48 horas de anticipación para tortas clásicas y 5 días para pedidos personalizados o eventos.",
      delivery_area: "Entregas a coordinar en Rancagua y comunas aledañas.",
      custom_orders: "Realizamos decoraciones temáticas para cumpleaños, aniversarios y fechas especiales."
    },
    updated_at: (/* @__PURE__ */ new Date()).toISOString()
  },
  contact: {
    id: "sc4",
    section_key: "contact",
    title: "Contáctanos y Endulza tu Día",
    subtitle: "Estamos atentos para resolver tus consultas y recibir tus pedidos",
    description: "Escríbenos directamente por WhatsApp para consultar disponibilidad y fechas de entrega.",
    image_path: null,
    button_text: "Escribir por WhatsApp",
    additional_data: {},
    updated_at: (/* @__PURE__ */ new Date()).toISOString()
  }
};
const useSiteContent = () => {
  const supabase = useSupabaseClient();
  const contents = useState("site_contents", () => defaultContents);
  const isLoading = useState("site_contents_loading", () => false);
  const fetchContents = async () => {
    isLoading.value = true;
    try {
      const { data, error } = await supabase.from("site_content").select("*");
      if (!error && data && data.length > 0) {
        data.forEach((item) => {
          contents.value[item.section_key] = item;
        });
      }
    } catch (err) {
      console.warn("Usando contenidos locales por defecto:", err);
    } finally {
      isLoading.value = false;
    }
  };
  const updateSection = async (sectionKey, payload) => {
    isLoading.value = true;
    try {
      const { data, error } = await supabase.from("site_content").upsert({
        section_key: sectionKey,
        ...payload,
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      }, { onConflict: "section_key" }).select().single();
      if (error) throw error;
      contents.value[sectionKey] = data;
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };
  return {
    contents,
    isLoading,
    fetchContents,
    updateSection
  };
};

export { useSiteContent as u };
//# sourceMappingURL=useSiteContent-FedEjmfZ.mjs.map
