import { computed, watch, onMounted } from 'vue';
import type { Product, CartItem } from '~/types';
import { useToast } from '~/composables/useToast';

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

  // Inicializar persistencia de forma segura en cliente
  if (import.meta.client && !isHydrated.value) {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          items.value = parsed.map((item: any) => ({
            id: String(item.id),
            name: String(item.name || ''),
            slug: String(item.slug || ''),
            price: Number(item.price) || 0,
            quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
            image_path: item.image_path || null,
            availability: item.availability || 'available',
            is_active: item.is_active !== false,
          }));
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

  // Agregar al carrito
  const addItem = (product: Product, quantityToAdd = 1) => {
    if (product.availability === 'sold_out') {
      toast.warning('Este producto se encuentra agotado temporalmente.');
      return;
    }

    const qty = Math.max(1, Math.floor(quantityToAdd));
    const existingIndex = items.value.findIndex((item) => item.id === product.id);

    if (existingIndex > -1) {
      items.value[existingIndex].quantity += qty;
    } else {
      items.value.push({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        quantity: qty,
        image_path: product.image_path,
        availability: product.availability,
        is_active: product.is_active,
      });
    }

    lastAddedId.value = product.id;
    // Resetear id tras la animación
    setTimeout(() => {
      if (lastAddedId.value === product.id) {
        lastAddedId.value = null;
      }
    }, 1200);

    toast.success(`Se agregó "${product.name}" al carrito.`);
  };

  // Modificar cantidad
  const updateQuantity = (productId: string, newQuantity: number) => {
    const target = items.value.find((item) => item.id === productId);
    if (!target) return;

    const parsed = Math.floor(newQuantity);
    if (parsed <= 0) {
      removeItem(productId);
      return;
    }

    target.quantity = Math.min(99, parsed);
  };

  const increaseQuantity = (productId: string) => {
    const target = items.value.find((item) => item.id === productId);
    if (target && target.quantity < 99) {
      target.quantity += 1;
    }
  };

  const decreaseQuantity = (productId: string) => {
    const target = items.value.find((item) => item.id === productId);
    if (!target) return;
    if (target.quantity > 1) {
      target.quantity -= 1;
    } else {
      removeItem(productId);
    }
  };

  // Eliminar producto
  const removeItem = (productId: string) => {
    const item = items.value.find((i) => i.id === productId);
    items.value = items.value.filter((i) => i.id !== productId);
    if (item) {
      toast.info(`"${item.name}" fue eliminado del carrito.`);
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
   * Valida productos contra Supabase antes de enviar pedido:
   * Verifica que sigan activos, no estén agotados y que sus precios no hayan cambiado.
   */
  const validateCartItems = async (): Promise<{ valid: boolean; message?: string }> => {
    if (items.value.length === 0) {
      return { valid: false, message: 'El carrito está vacío.' };
    }

    isValidating.value = true;
    try {
      const productIds = items.value.map((i) => i.id);
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, availability, is_active')
        .in('id', productIds);

      if (error) {
        console.error('Error validando disponibilidad:', error);
        // En caso de error de red o timeout, permitimos continuar informando
        return { valid: true };
      }

      const dbMap = new Map((data || []).map((p: any) => [p.id, p]));
      let hasChanges = false;
      const issues: string[] = [];

      for (let i = items.value.length - 1; i >= 0; i--) {
        const item = items.value[i];
        const dbProduct = dbMap.get(item.id);

        if (!dbProduct || !dbProduct.is_active) {
          issues.push(`"${item.name}" ya no está disponible y fue retirado de tu pedido.`);
          items.value.splice(i, 1);
          hasChanges = true;
          continue;
        }

        if (dbProduct.availability === 'sold_out') {
          issues.push(`"${item.name}" se encuentra agotado temporalmente.`);
          items.value.splice(i, 1);
          hasChanges = true;
          continue;
        }

        if (dbProduct.price !== item.price) {
          issues.push(`El precio de "${item.name}" cambió a ${formatCLP(dbProduct.price)}.`);
          item.price = dbProduct.price;
          hasChanges = true;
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
