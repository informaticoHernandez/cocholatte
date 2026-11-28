import type { Product, FilterOptions } from '~/types';

const defaultProducts: Product[] = [
  {
    id: 'p1',
    category_id: 'c1',
    name: 'Torta de Chocolate Fudge',
    slug: 'torta-chocolate-fudge',
    description: 'Tres capas de bizcocho húmedo de cacao 70%, relleno de manjar artesanal y ganache sedosa de chocolate semiamargo. Decorada con virutas de chocolate fino.',
    price: 24990,
    image_path: '/images/seed/torta-chocolate.svg',
    additional_images: [],
    availability: 'available',
    is_active: true,
    is_featured: true,
    sort_order: 1,
    created_at: '',
    updated_at: '',
    category: { id: 'c1', name: 'Tortas', slug: 'tortas', description: '', image_path: null, is_active: true, sort_order: 1, created_at: '', updated_at: '' }
  },
  {
    id: 'p2',
    category_id: 'c1',
    name: 'Torta de Frutillas y Crema Chantilly',
    slug: 'torta-frutillas-crema',
    description: 'Bizcochuelo de vainilla esponjoso, remojado en almíbar casero, abundante crema chantilly ligera y frutillas frescas de temporada.',
    price: 22990,
    image_path: '/images/seed/torta-frutillas.svg',
    additional_images: [],
    availability: 'available',
    is_active: true,
    is_featured: true,
    sort_order: 2,
    created_at: '',
    updated_at: '',
    category: { id: 'c1', name: 'Tortas', slug: 'tortas', description: '', image_path: null, is_active: true, sort_order: 1, created_at: '', updated_at: '' }
  },
  {
    id: 'p3',
    category_id: 'c5',
    name: 'Cheesecake New York Frutos Rojos',
    slug: 'cheesecake-frutos-rojos',
    description: 'Horneado lentamente sobre una base crocante de galletas de canela. Cubierto con mermelada artesanal de frambuesas y moras.',
    price: 19990,
    image_path: '/images/seed/cheesecake.svg',
    additional_images: [],
    availability: 'available',
    is_active: true,
    is_featured: true,
    sort_order: 3,
    created_at: '',
    updated_at: '',
    category: { id: 'c5', name: 'Cheesecakes', slug: 'cheesecakes', description: '', image_path: null, is_active: true, sort_order: 5, created_at: '', updated_at: '' }
  },
  {
    id: 'p4',
    category_id: 'c4',
    name: 'Caja de Brownies Artesanales (6 un.)',
    slug: 'caja-brownies-artesanales',
    description: 'Caja degustación con 6 cuadrados de brownie melcochoso: nueces, centro de manjar casero y chocolate blanco.',
    price: 10990,
    image_path: '/images/seed/brownies.svg',
    additional_images: [],
    availability: 'available',
    is_active: true,
    is_featured: true,
    sort_order: 4,
    created_at: '',
    updated_at: '',
    category: { id: 'c4', name: 'Brownies', slug: 'brownies', description: '', image_path: null, is_active: true, sort_order: 4, created_at: '', updated_at: '' }
  },
  {
    id: 'p5',
    category_id: 'c2',
    name: 'Set Cupcakes Vainilla y Frambuesa (6 un.)',
    slug: 'set-cupcakes-vainilla',
    description: 'Pastelitos suaves de vainilla Bourbon con corazón de coulis de frambuesa y frosting de buttercream rosa pastel.',
    price: 9500,
    image_path: '/images/seed/cupcakes-vainilla.svg',
    additional_images: [],
    availability: 'available',
    is_active: true,
    is_featured: false,
    sort_order: 5,
    created_at: '',
    updated_at: '',
    category: { id: 'c2', name: 'Cupcakes', slug: 'cupcakes', description: '', image_path: null, is_active: true, sort_order: 2, created_at: '', updated_at: '' }
  },
  {
    id: 'p6',
    category_id: 'c3',
    name: 'Galletas Choco-Chips Clásicas (Docena)',
    slug: 'galletas-choco-chips-docena',
    description: 'Crujientes por fuera y suaves por dentro, preparadas con auténtica mantequilla y trozos generosos de chocolate amargo.',
    price: 7990,
    image_path: '/images/seed/galletas-chocolate.svg',
    additional_images: [],
    availability: 'available',
    is_active: true,
    is_featured: false,
    sort_order: 6,
    created_at: '',
    updated_at: '',
    category: { id: 'c3', name: 'Galletas', slug: 'galletas', description: '', image_path: null, is_active: true, sort_order: 3, created_at: '', updated_at: '' }
  },
  {
    id: 'p7',
    category_id: 'c6',
    name: 'Alfajores de Maicena Artesanales (8 un.)',
    slug: 'alfajores-maicena-artesanales',
    description: 'Masa que se deshace en el paladar, relleno con abundante manjar de campo y bordes pasados por coco rallado fino.',
    price: 6500,
    image_path: '/images/seed/alfajores.svg',
    additional_images: [],
    availability: 'made_to_order',
    is_active: true,
    is_featured: false,
    sort_order: 7,
    created_at: '',
    updated_at: '',
    category: { id: 'c6', name: 'Postres', slug: 'postres', description: '', image_path: null, is_active: true, sort_order: 6, created_at: '', updated_at: '' }
  },
  {
    id: 'p8',
    category_id: 'c6',
    name: 'Tartaleta de Frutas de la Estación',
    slug: 'tartaleta-frutas-estacion',
    description: 'Masa quebrada crocante, crema pastelera artesanal y selección fresca de frutas con brillo suave.',
    price: 16990,
    image_path: '/images/seed/tartaleta.svg',
    additional_images: [],
    availability: 'sold_out',
    is_active: true,
    is_featured: false,
    sort_order: 8,
    created_at: '',
    updated_at: '',
    category: { id: 'c6', name: 'Postres', slug: 'postres', description: '', image_path: null, is_active: true, sort_order: 6, created_at: '', updated_at: '' }
  }
];

export const useProducts = () => {
  const supabase = useSupabaseClient();
  const products = useState<Product[]>('app_products', () => defaultProducts);
  const isLoading = useState<boolean>('products_loading', () => false);
  const error = useState<string | null>('products_error', () => null);

  const fetchProducts = async (filters: FilterOptions = {}, includeInactive = false) => {
    isLoading.value = true;
    error.value = null;
    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          category:categories(*),
          variants:product_variants(*)
        `)
        .order('sort_order', { ascending: true });

      if (!includeInactive) {
        query = query.eq('is_active', true);
      }

      if (filters.categoryId) {
        query = query.eq('category_id', filters.categoryId);
      }

      if (filters.onlyFeatured) {
        query = query.eq('is_featured', true);
      }

      if (filters.availability) {
        query = query.eq('availability', filters.availability);
      }

      const { data, error: sbError } = await query;
      if (sbError) {
        console.warn('Usando catálogo inicial:', sbError.message);
      } else if (data && data.length > 0) {
        // En frontend público, asegurar que solo mostramos productos con categorías activas
        const filtered = includeInactive
          ? data
          : data.filter((p: any) => p.category && p.category.is_active);
        products.value = filtered as Product[];
      }
    } catch (err: any) {
      error.value = err.message || 'Error al obtener productos';
    } finally {
      isLoading.value = false;
    }
  };

  const getProductBySlug = async (slug: string): Promise<Product | null> => {
    // Primero buscar en el estado local
    const local = products.value.find((p) => p.slug === slug);
    if (local) return local;

    try {
      const { data, error: sbError } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(*),
          variants:product_variants(*)
        `)
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();

      if (sbError || !data) return null;
      return data as Product;
    } catch {
      return null;
    }
  };

  const getProductById = async (id: string): Promise<Product | null> => {
    const local = products.value.find((p) => p.id === id);
    if (local) return local;

    try {
      const { data, error: sbError } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(*),
          variants:product_variants(*)
        `)
        .eq('id', id)
        .maybeSingle();

      if (sbError || !data) return null;
      return data as Product;
    } catch {
      return null;
    }
  };

  const createProduct = async (
    productData: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'category' | 'variants'>,
    variantsData?: Array<{ name: string; price: number; availability: string; is_active: boolean; sort_order: number }>
  ) => {
    isLoading.value = true;
    try {
      const { data, error: sbError } = await supabase
        .from('products')
        .insert([productData])
        .select()
        .single();

      if (sbError) throw sbError;

      // Si tiene variantes, insertarlas vinculadas al producto
      if (productData.has_variants && variantsData && variantsData.length > 0) {
        const variantsToInsert = variantsData.map((v, idx) => ({
          product_id: data.id,
          name: v.name.trim(),
          price: Math.max(1, Math.floor(v.price)),
          availability: v.availability || 'available',
          is_active: v.is_active !== false,
          sort_order: v.sort_order ?? idx,
        }));

        const { error: varError } = await supabase
          .from('product_variants')
          .insert(variantsToInsert);

        if (varError) {
          console.error('Error insertando variantes:', varError);
          throw varError;
        }
      }

      await fetchProducts({}, true);
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };

  const updateProduct = async (
    id: string,
    productData: Partial<Product>,
    variantsData?: Array<{ id?: string; name: string; price: number; availability: string; is_active: boolean; sort_order: number }>
  ) => {
    isLoading.value = true;
    try {
      // Excluir campos joined para evitar error en Postgres
      const { category, variants, ...cleanData } = productData as any;
      const { data, error: sbError } = await supabase
        .from('products')
        .update({ ...cleanData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (sbError) throw sbError;

      // Sincronizar variantes si está en modo has_variants
      if (productData.has_variants && variantsData !== undefined) {
        // 1. Obtener variantes existentes en base de datos
        const { data: existingVariants } = await supabase
          .from('product_variants')
          .select('id')
          .eq('product_id', id);

        const currentIds = (existingVariants || []).map((v: any) => v.id);
        const incomingIds = variantsData.filter((v) => v.id).map((v) => v.id);

        // 2. Eliminar las que ya no están
        const toDelete = currentIds.filter((cid: string) => !incomingIds.includes(cid));
        if (toDelete.length > 0) {
          await supabase.from('product_variants').delete().in('id', toDelete);
        }

        // 3. Insertar o actualizar variantes recibidas
        for (let i = 0; i < variantsData.length; i++) {
          const v = variantsData[i];
          const variantPayload = {
            product_id: id,
            name: v.name.trim(),
            price: Math.max(1, Math.floor(v.price)),
            availability: v.availability || 'available',
            is_active: v.is_active !== false,
            sort_order: v.sort_order ?? i,
            updated_at: new Date().toISOString(),
          };

          if (v.id) {
            await supabase
              .from('product_variants')
              .update(variantPayload)
              .eq('id', v.id);
          } else {
            await supabase
              .from('product_variants')
              .insert([variantPayload]);
          }
        }
      } else if (productData.has_variants === false) {
        // Si se desactivaron las variantes para volver a producto simple, eliminamos variantes previas
        await supabase.from('product_variants').delete().eq('product_id', id);
      }

      await fetchProducts({}, true);
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };

  const deleteProduct = async (id: string) => {
    isLoading.value = true;
    try {
      const { error: sbError } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (sbError) throw sbError;
      await fetchProducts({}, true);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  };

  const uploadProductImage = async (file: File): Promise<{ success: boolean; url?: string; error?: string }> => {
    try {
      const ext = file.name.split('.').pop() || 'webp';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;
      const filePath = `products/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      return { success: true, url: publicUrlData.publicUrl };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    products,
    isLoading,
    error,
    fetchProducts,
    getProductBySlug,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
  };
};
