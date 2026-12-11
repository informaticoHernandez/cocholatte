export * from './database';
export * from './costs';

export interface WhatsAppOrderPayload {
  productName: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface CartItem {
  id: string; // unique item key in cart: either productId or `${productId}__${variantId}`
  product_id: string;
  variant_id?: string | null;
  name: string;
  variant_name?: string | null;
  slug: string;
  price: number;
  quantity: number;
  image_path?: string | null;
  availability: string;
  is_active: boolean;
}

export interface MultiProductOrderPayload {
  items: CartItem[];
  notes?: string;
}

export interface FilterOptions {
  categoryId?: string | null;
  searchQuery?: string;
  availability?: string;
  onlyFeatured?: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  duration?: number;
}
