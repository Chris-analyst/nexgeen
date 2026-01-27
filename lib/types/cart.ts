export interface CartItem {
  programId: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  price: number;
  priceId: string;
  programType: 'self_paced' | 'instructor_led';
}

export interface CartState {
  items: CartItem[];
  total: number;
}
