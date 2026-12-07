export type CategoryId = 'todos' | 'kits' | 'roupas' | 'vestidos' | 'enxoval' | 'buba';

export type GiftOccasionId =
  | 'all'
  | 'maternidade'
  | 'dia-a-dia'
  | 'festas'
  | 'banho'
  | 'buba-passeio';

export interface ColorOption {
  name: string;
  hex: string;
  imageUrl?: string;
}

export type IllustrationKey =
  | 'kit-azul-bebe'
  | 'kit-lilas'
  | 'kit-bege-verde'
  | 'shortinho-moletinho'
  | 'body-canelado'
  | 'conjunto-body-calca'
  | 'combo-3-bodies'
  | 'conjunto-tenis'
  | 'conjunto-sol-coelhinha'
  | 'kit-cogumelo'
  | 'toalha-ursinho'
  | 'toalha-fralda'
  | 'fraldas-premium'
  | 'babador-bandana';

export interface Product {
  id: string;
  sku: string;
  brand: string;
  title: string;
  categoryId: Exclude<CategoryId, 'todos'>;
  categoryLabel: string;
  description: string;
  detailsText: string;
  careText: string;
  priceLabel: string;
  stickyPriceLabel: string;
  unitPrice: number | null;
  colors: ColorOption[];
  sizes: string[];
  bestSeller?: boolean;
  giftTag: Exclude<GiftOccasionId, 'all'>;
  illustration: IllustrationKey;
  imageUrl?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  title: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  quantity: number;
  unitPrice: number | null;
  priceLabel: string;
  illustration: IllustrationKey;
  imageUrl?: string;
}

export interface ShippingOption {
  id: string;
  label: string;
  eta: string;
  priceText: string;
}

export interface ShippingResult {
  cep: string;
  regionLabel: string;
  options: ShippingOption[];
}

export interface CepLookupResult {
  cep: string;
  street: string;
  neighborhood: string;
  cityState: string;
  fromApi: boolean;
}

export type PaymentMethodId = 'pix' | 'credito' | 'debito' | 'dinheiro';

export interface CheckoutOrderDetails {
  orderId: string;
  customerName: string;
  customerPhone: string;
  deliveryMode: 'entrega' | 'retirada';
  cep: string;
  street: string;
  quadra: string;
  lote: string;
  numberComplement: string;
  neighborhood: string;
  cityState: string;
  reference: string;
  paymentMethod: PaymentMethodId;
  cashChangeFor: string;
}

