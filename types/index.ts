export * from './database';

export interface WhatsAppOrderPayload {
  productName: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface CartItem {
  id: string; // product id
  name: string;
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
