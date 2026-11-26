import { u as useSupabaseClient } from './useSupabaseClient-DJk5LJy-.mjs';
import { a as useState } from './server.mjs';

const defaultCategories = [
  { id: "c1", name: "Tortas", slug: "tortas", description: "Tortas artesanales para celebraciones.", image_path: "/images/seed/torta-chocolate.svg", is_active: true, sort_order: 1, created_at: "", updated_at: "" },
  { id: "c2", name: "Cupcakes", slug: "cupcakes", description: "Delicados pastelitos con suaves cremas.", image_path: "/images/seed/cupcakes-vainilla.svg", is_active: true, sort_order: 2, created_at: "", updated_at: "" },
  { id: "c3", name: "Galletas", slug: "galletas", description: "Galletas horneadas con mantequilla premium.", image_path: "/images/seed/galletas-chocolate.svg", is_active: true, sort_order: 3, created_at: "", updated_at: "" },
  { id: "c4", name: "Brownies", slug: "brownies", description: "Fudge brownies intensos de chocolate.", image_path: "/images/seed/brownies.svg", is_active: true, sort_order: 4, created_at: "", updated_at: "" },
  { id: "c5", name: "Cheesecakes", slug: "cheesecakes", description: "Textura cremosa con frutos del bosque.", image_path: "/images/seed/cheesecake.svg", is_active: true, sort_order: 5, created_at: "", updated_at: "" },
  { id: "c6", name: "Postres", slug: "postres", description: "Alfajores, tartaletas y delicias dulces.", image_path: "/images/seed/alfajores.svg", is_active: true, sort_order: 6, created_at: "", updated_at: "" }
];
const useCategories = () => {
  const supabase = useSupabaseClient();
  const categories = useState("app_categories", () => defaultCategories);
  const isLoading = useState("categories_loading", () => false);
  const error = useState("categories_error", () => null);
  const fetchCategories = async (includeInactive = false) => {
    isLoading.value = true;
    error.value = null;
    try {
      let query = supabase.from("categories").select("*").order("sort_order", { ascending: true });
      if (!includeInactive) {
        query = query.eq("is_active", true);
      }
      const { data, error: sbError } = await query;
      if (sbError) {
        console.warn("Usando categorías predeterminadas:", sbError.message);
      } else if (data && data.length > 0) {
        categories.value = data;
      }
    } catch (err) {
      error.value = err.message || "Error al obtener categorías";
    } finally {
      isLoading.value = false;
    }
  };
  const createCategory = async (catData) => {
    isLoading.value = true;
    try {
      const { data, error: sbError } = await supabase.from("categories").insert([catData]).select().single();
      if (sbError) throw sbError;
      await fetchCategories(true);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };
  const updateCategory = async (id, catData) => {
    isLoading.value = true;
    try {
      const { data, error: sbError } = await supabase.from("categories").update({ ...catData, updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", id).select().single();
      if (sbError) throw sbError;
      await fetchCategories(true);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };
  const deleteCategory = async (id) => {
    isLoading.value = true;
    try {
      const { count, error: countErr } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
      if (countErr) throw countErr;
      if (count && count > 0) {
        return {
          success: false,
          error: `No puedes eliminar esta categoría porque tiene ${count} producto(s) asociado(s). Reasígnalos primero.`
        };
      }
      const { error: sbError } = await supabase.from("categories").delete().eq("id", id);
      if (sbError) throw sbError;
      await fetchCategories(true);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };
  return {
    categories,
    isLoading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory
  };
};

export { useCategories as u };
//# sourceMappingURL=useCategories-DyGTU9d7.mjs.map
