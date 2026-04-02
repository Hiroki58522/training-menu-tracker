export type MenuEntry = {
  id: string;
  storeName: string;
  itemName: string;
  protein: number;
  fat: number;
  carbs: number;
  calories: number | null;
  price: number | null;
  memo: string;
  genre: string;
  area: string;
  favorite: boolean;
  officialUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type MenuDraft = Omit<MenuEntry, "id" | "createdAt" | "updatedAt">;

export type SortOption =
  | "createdAt-desc"
  | "protein-desc"
  | "fat-asc"
  | "carbs-asc"
  | "calories-asc";

export type FilterState = {
  storeQuery: string;
  itemQuery: string;
  minProtein: string;
  maxFat: string;
  minCarbs: string;
  maxCarbs: string;
  favoriteOnly: boolean;
  genre: string;
  area: string;
  sortBy: SortOption;
};

export type FormValues = {
  storeName: string;
  itemName: string;
  protein: string;
  fat: string;
  carbs: string;
  calories: string;
  price: string;
  memo: string;
  genre: string;
  area: string;
  favorite: boolean;
  officialUrl: string;
};

export type FormErrors = Partial<Record<keyof FormValues, string>>;

export type DataSourceKind = "localStorage" | "firebase" | "supabase";
