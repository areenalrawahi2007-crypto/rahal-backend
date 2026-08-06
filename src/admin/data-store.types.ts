export type Category = {
  id: string;
  page: string;
  name: string;
  desc: string;
  icon: string;
};

export type Product = {
  id: string;
  category: string;
  name: string;
  desc: string;
  price: number;
  unit: string;
  emoji: string;
  tags: string[];
  supplier?: string;
  qcDate?: string;
};

export type Supplier = {
  id: string;
  name: string;
  category: string;
  initials: string;
  rating: number;
  city: string;
  tags: string[];
  // شارة "مفحوص من رحّال" بالموقع تعتمد على هذا الحقل — true فقط لو تم اعتماد طلب انضمام حقيقي
  verified: boolean;
};

export type TripItem = { id: string; qty: number };

export type Trip = {
  id: string;
  name: string;
  days: number;
  emoji: string;
  desc: string;
  items: TripItem[];
  rating?: number;
  reviewCount?: number;
  reviews?: string[];
};

export type Store = {
  categories: Category[];
  categorySvg: Record<string, string>;
  products: Product[];
  trips: Trip[];
  suppliers: Supplier[];
};
