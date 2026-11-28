import { computed, watch } from 'vue';
import type { Product, ProductVariant, CartItem } from '~/types';
import { useToast } from '~/composables/useToast';
import { useSupabaseClient } from '#imports';

const CART_STORAGE_KEY = 'cocholatte_cart_v1';
const CART_NOTES_KEY = 'cocholatte_cart_notes_v1';

export const useCart = () => {
  const items = useState<CartItem[]>('cocholatte_cart_items', () => []);
  const isOpen = useState<boolean>('cocholatte_cart_is_open', () => false);
  const notes = useState<string>('cocholatte_cart_notes', () => '');
  const isValidating = useState<boolean>('cocholatte_cart_validating', () => false);
  const isHydrated = useState<boolean>('cocholatte_cart_hydrated', () => false);
  const lastAddedId = useState<string | null>('cocholatte_cart_last_added_id', () => null);

  const toast = useToast();
  const supabase = useSupabaseClient();

  // Inicializar persistencia de forma segura en cliente y compatible hacia atrás
  if (import.meta.client && !isHydrated.value) {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          items.value = parsed.map((item: any) => {
            const productId = String(item.product_id || item.id);
            const variantId = item.variant_id ? String(item.variant_id) : null;
            const uniqueCartId = variantId ? `${productId}__${variantId}` : productId;

            return {
              id: uniqueCartId,
              product_id: productId,
              variant_id: variantId,
              name: String(item.name || ''),
              variant_name: item.variant_name || null,
              slug: String(item.slug || ''),
              price: Number(item.price) || 0,
              quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
              image_path: item.image_path || null,
              availability: item.availability || 'available',
              is_active: item.is_active !== false,
            };
          });
        }
      }
      const storedNotes = localStorage.getItem(CART_NOTES_KEY);
      if (storedNotes) {
        notes.value = storedNotes;
      }
    } catch (e) {
      console.error('Error al restaurar carrito desde localStorage:', e);
    }
    isHydrated.value = true;
  }

  // Sincronizar cambios en localStorage sólo en el cliente
  if (import.meta.client) {
    watch(
      items,
      (newItems) => {
        try {
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newItems));
        } catch (e) {
          console.error('Error al guardar carrito en localStorage:', e);
        }
      },
      { deep: true }
    );

    watch(notes, (newNotes) => {
      try {
        localStorage.setItem(CART_NOTES_KEY, newNotes);
      } catch (e) {
        console.error('Error al guardar notas en localStorage:', e);
      }
    });
  }

  // Totales computados
  const totalItemsCount = computed(() => {
    return items.value.reduce((total, item) => total + item.quantity, 0);
  });

  const subtotal = computed(() => {
    return items.value.reduce((total, item) => total + item.price * item.quantity, 0);
  });

  const totalReferencial = computed(() => {
    return subtotal.value;
  });

  const isEmpty = computed(() => items.value.length === 0);

  // Agregar al carrito (admite producto simple o variante)
  const addItem = (product: Product, quantityToAdd = 1, variant?: ProductVariant | null) => {
    const isTargetSoldOut = variant
      ? variant.availability === 'sold_out'
      : product.availability === 'sold_out';

    if (isTargetSoldOut) {
      toast.warning('Esta opción se encuentra agotada temporalmente.');
      return;
    }

    const qty = Math.max(1, Math.floor(quantityToAdd));
    const variantId = variant?.id || null;
    const itemCartId = variantId ? `${product.id}__${variantId}` : product.id;
    const itemPrice = variant ? variant.price : product.price;
    const variantName = variant ? variant.name : null;

    const existingIndex = items.value.findIndex((item) => item.id === itemCartId);

    if (existingIndex > -1) {
      items.value[existingIndex].quantity += qty;
    } else {
      items.value.push({
        id: itemCartId,
        product_id: product.id,
        variant_id: variantId,
        name: product.name,
        variant_name: variantName,
        slug: product.slug,
        price: itemPrice,
        quantity: qty,
        image_path: product.image_path,
        availability: variant ? variant.availability : product.availability,
        is_active: variant ? (variant.is_active && product.is_active) : product.is_active,
      });
    }

    lastAddedId.value = itemCartId;
    // Resetear id tras la animación
    setTimeout(() => {
      if (lastAddedId.value === itemCartId) {
        lastAddedId.value = null;
      }
    }, 1200);

    const displayName = variantName ? `${product.name} (${variantName})` : product.name;
    toast.success(`Se agregó "${displayName}" al carrito.`);
  };

  // Modificar cantidad por itemCartId
  const updateQuantity = (cartItemId: string, newQuantity: number) => {
    const target = items.value.find((item) => item.id === cartItemId);
    if (!target) return;

    const parsed = Math.floor(newQuantity);
    if (parsed <= 0) {
      removeItem(cartItemId);
      return;
    }

    target.quantity = Math.min(99, parsed);
  };

  const increaseQuantity = (cartItemId: string) => {
    const target = items.value.find((item) => item.id === cartItemId);
    if (target && target.quantity < 99) {
      target.quantity += 1;
    }
  };

  const decreaseQuantity = (cartItemId: string) => {
    const target = items.value.find((item) => item.id === cartItemId);
    if (!target) return;
    if (target.quantity > 1) {
      target.quantity -= 1;
    } else {
      removeItem(cartItemId);
    }
  };

  // Eliminar producto por itemCartId
  const removeItem = (cartItemId: string) => {
    const item = items.value.find((i) => i.id === cartItemId);
    items.value = items.value.filter((i) => i.id !== cartItemId);
    if (item) {
      const displayName = item.variant_name ? `${item.name} (${item.variant_name})` : item.name;
      toast.info(`"${displayName}" fue eliminado del carrito.`);
    }
  };

  // Vaciar carrito
  const clearCart = () => {
    items.value = [];
    notes.value = '';
    if (import.meta.client) {
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
        localStorage.removeItem(CART_NOTES_KEY);
      } catch (e) {
        console.error('Error al limpiar localStorage:', e);
      }
    }
  };

  // Control del drawer
  const openCart = () => {
    isOpen.value = true;
  };

  const closeCart = () => {
    isOpen.value = false;
  };

  const toggleCart = () => {
    isOpen.value = !isOpen.value;
  };

  /**
   * Valida productos y variantes contra Supabase antes de enviar pedido:
   * Verifica que tanto productos como variantes sigan activos, no estén agotados y que sus precios no hayan cambiado.
   */
  const validateCartItems = async (): Promise<{ valid: boolean; message?: string }> => {
    if (items.value.length === 0) {
      return { valid: false, message: 'El carrito está vacío.' };
    }

    isValidating.value = true;
    try {
      const productIds = Array.from(new Set(items.value.map((i) => i.product_id)));
      const variantIds = items.value.filter((i) => i.variant_id).map((i) => i.variant_id as string);

      // 1. Consultar productos
      const { data: dbProducts, error: prodErr } = await supabase
        .from('products')
        .select('id, name, price, availability, is_active')
        .in('id', productIds);

      if (prodErr) {
        console.warn('Advertencia validando productos en Supabase:', prodErr.message);
        return { valid: true };
      }

      // 2. Consultar variantes si existen en el carrito
      let dbVariants: any[] = [];
      if (variantIds.length > 0) {
        const { data: varData, error: varErr } = await supabase
          .from('product_variants')
          .select('id, product_id, name, price, availability, is_active')
          .in('id', variantIds);

        if (!varErr && varData) {
          dbVariants = varData;
        }
      }

      const prodMap = new Map((dbProducts || []).map((p: any) => [p.id, p]));
      const varMap = new Map(dbVariants.map((v: any) => [v.id, v]));

      let hasChanges = false;
      const issues: string[] = [];

      for (let i = items.value.length - 1; i >= 0; i--) {
        const item = items.value[i];
        const dbProduct = prodMap.get(item.product_id);
        const displayName = item.variant_name ? `${item.name} (${item.variant_name})` : item.name;

        // Validar producto padre
        if (!dbProduct || !dbProduct.is_active) {
          issues.push(`"${displayName}" ya no está disponible y fue retirado de tu pedido.`);
          items.value.splice(i, 1);
          hasChanges = true;
          continue;
        }

        // Si es variante específica
        if (item.variant_id) {
          const dbVariant = varMap.get(item.variant_id);
          if (!dbVariant || !dbVariant.is_active) {
            issues.push(`El tamaño "${item.variant_name}" de "${item.name}" ya no está disponible.`);
            items.value.splice(i, 1);
            hasChanges = true;
            continue;
          }

          if (dbVariant.availability === 'sold_out') {
            issues.push(`El tamaño "${item.variant_name}" de "${item.name}" se encuentra agotado.`);
            items.value.splice(i, 1);
            hasChanges = true;
            continue;
          }

          if (dbVariant.price !== item.price) {
            issues.push(`El precio de "${displayName}" se actualizó a $${dbVariant.price.toLocaleString('es-CL')}.`);
            item.price = dbVariant.price;
            hasChanges = true;
          }
        } else {
          // Si es producto simple
          if (dbProduct.availability === 'sold_out') {
            issues.push(`"${item.name}" se encuentra agotado temporalmente.`);
            items.value.splice(i, 1);
            hasChanges = true;
            continue;
          }

          if (dbProduct.price !== item.price) {
            issues.push(`El precio de "${item.name}" se actualizó a $${dbProduct.price.toLocaleString('es-CL')}.`);
            item.price = dbProduct.price;
            hasChanges = true;
          }
        }
      }

      if (hasChanges) {
        return {
          valid: false,
          message: issues.join('\n'),
        };
      }

      return { valid: true };
    } catch (e: any) {
      console.error('Excepción en validateCartItems:', e);
      return { valid: true };
    } finally {
      isValidating.value = false;
    }
  };

  return {
    items,
    isOpen,
    notes,
    isValidating,
    isHydrated,
    lastAddedId,
    totalItemsCount,
    subtotal,
    totalReferencial,
    isEmpty,
    addItem,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
    openCart,
    closeCart,
    toggleCart,
    validateCartItems,
  };
};
