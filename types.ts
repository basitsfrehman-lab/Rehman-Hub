export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  image: string;
  badge?: string;
  description: string;
  specs?: string[];
  features?: string[];
  detailedSpecs?: Record<string, string>;
  video?: string;
  images?: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface OrderFormData {
  name: string;
  phone: string;
  email?: string;
  address: string;
  landmark?: string;
  confirmationMessage?: string;
}
