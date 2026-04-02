import type { FilterState, MenuDraft, MenuEntry, SortOption } from "../types";

export const defaultFilters: FilterState = {
  storeQuery: "",
  itemQuery: "",
  minProtein: "",
  maxFat: "",
  minCarbs: "",
  maxCarbs: "",
  favoriteOnly: false,
  genre: "",
  area: "",
  sortBy: "createdAt-desc",
};

export const emptyDraft: MenuDraft = {
  storeName: "",
  itemName: "",
  protein: 0,
  fat: 0,
  carbs: 0,
  calories: null,
  price: null,
  memo: "",
  genre: "",
  area: "",
  favorite: false,
  officialUrl: "",
};

export function toFormValue(value: number | null): string {
  return value === null ? "" : String(value);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatNumber(value: number | null, unit = ""): string {
  if (value === null) {
    return "-";
  }

  const formatted = Number.isInteger(value)
    ? value.toLocaleString("ja-JP")
    : value.toLocaleString("ja-JP", { maximumFractionDigits: 1 });

  return `${formatted}${unit}`;
}

function includesQuery(source: string, query: string): boolean {
  return source.toLocaleLowerCase().includes(query.toLocaleLowerCase());
}

function isValidBound(input: string, value: number, mode: "min" | "max"): boolean {
  if (!input.trim()) {
    return true;
  }

  const parsed = Number(input);

  if (!Number.isFinite(parsed)) {
    return true;
  }

  return mode === "min" ? value >= parsed : value <= parsed;
}

export function filterMenus(menus: MenuEntry[], filters: FilterState): MenuEntry[] {
  return menus.filter((menu) => {
    if (filters.storeQuery && !includesQuery(menu.storeName, filters.storeQuery)) {
      return false;
    }

    if (filters.itemQuery && !includesQuery(menu.itemName, filters.itemQuery)) {
      return false;
    }

    if (!isValidBound(filters.minProtein, menu.protein, "min")) {
      return false;
    }

    if (!isValidBound(filters.maxFat, menu.fat, "max")) {
      return false;
    }

    if (!isValidBound(filters.minCarbs, menu.carbs, "min")) {
      return false;
    }

    if (!isValidBound(filters.maxCarbs, menu.carbs, "max")) {
      return false;
    }

    if (filters.favoriteOnly && !menu.favorite) {
      return false;
    }

    if (filters.genre && menu.genre !== filters.genre) {
      return false;
    }

    if (filters.area && menu.area !== filters.area) {
      return false;
    }

    return true;
  });
}

export function sortMenus(menus: MenuEntry[], sortBy: SortOption): MenuEntry[] {
  const sorted = [...menus];

  sorted.sort((a, b) => {
    switch (sortBy) {
      case "protein-desc":
        return b.protein - a.protein;
      case "fat-asc":
        return a.fat - b.fat;
      case "carbs-asc":
        return a.carbs - b.carbs;
      case "calories-asc":
        return (a.calories ?? Number.POSITIVE_INFINITY) - (b.calories ?? Number.POSITIVE_INFINITY);
      case "createdAt-desc":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return sorted;
}

export function collectOptions(
  menus: MenuEntry[],
  key: "genre" | "area",
): string[] {
  return [...new Set(menus.map((menu) => menu[key]).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "ja"),
  );
}

export function countActiveFilters(filters: FilterState): number {
  return [
    filters.storeQuery,
    filters.itemQuery,
    filters.minProtein,
    filters.maxFat,
    filters.minCarbs,
    filters.maxCarbs,
    filters.genre,
    filters.area,
    filters.favoriteOnly ? "favorite" : "",
    filters.sortBy !== defaultFilters.sortBy ? filters.sortBy : "",
  ].filter(Boolean).length;
}
