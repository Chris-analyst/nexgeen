export interface CartItem {
  programId: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  price: number;
  priceId: string;
}

export interface CartState {
  items: CartItem[];
  total: number;
}
