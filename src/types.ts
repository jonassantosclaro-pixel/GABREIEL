export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  promoPrice?: number;
  images: string[];
  category: string;
  sizes: { [size: string]: number }; // Size name mapped to stock quantity
  colors: string[];
  sku: string;
  weight: number; // in kg
  status: 'active' | 'inactive';
  featured: boolean;
  salesCount: number;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  order: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  cep: string;
  address: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  items: OrderItem[];
  subtotal: number;
  shippingValue: number;
  shippingType: 'PAC' | 'SEDEX' | 'PDV';
  total: number;
  status: 'Pendente' | 'Pago' | 'Enviado' | 'Entregue' | 'Cancelado';
  paymentMethod: 'Pix' | 'Cartão' | 'Boleto' | 'PDV';
  isPDV: boolean;
  createdAt: number;
}

export interface HeroBanner {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  link: string;
}

export interface StoreSettings {
  id: string;
  name: string;
  logo: string;
  address: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  shippingBasePAC: number;
  shippingBaseSEDEX: number;
  heroBanners: HeroBanner[];
}
