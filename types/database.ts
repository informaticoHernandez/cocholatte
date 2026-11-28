export type ProductAvailability = 'available' | 'made_to_order' | 'sold_out';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  price: number;
  availability: ProductAvailability;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image_path: string | null;
  additional_images: string[] | null;
  availability: ProductAvailability;
  is_active: boolean;
  is_featured: boolean;
  has_variants?: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // Joined relation:
  category?: Category;
  variants?: ProductVariant[];
}

export interface SiteContent {
  id: string;
  section_key: 'hero' | 'about' | 'orders_info' | 'contact' | string;
  title: string;
  subtitle: string | null;
  description: string | null;
  image_path: string | null;
  button_text: string | null;
  additional_data: Record<string, any>;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  business_name: string;
  whatsapp_number: string;
  instagram_url: string | null;
  facebook_url: string | null;
  contact_email: string | null;
  business_hours: string | null;
  location: string | null;
  delivery_information: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_image_path: string | null;
  logo_path?: string | null;
  favicon_path?: string | null;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'superadmin';
  created_at: string;
}
