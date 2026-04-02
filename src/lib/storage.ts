import type { MenuEntry } from "../types";
import { seedMenus } from "./seedMenus";

const STORAGE_KEY = "training-menu-tracker:v1";

type StoredPayload = {
  version: 1;
  menus: MenuEntry[];
};

function isMenuEntry(value: unknown): value is MenuEntry {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.storeName === "string" &&
    typeof candidate.itemName === "string" &&
    typeof candidate.protein === "number" &&
    typeof candidate.fat === "number" &&
    typeof candidate.carbs === "number" &&
    (candidate.calories === null || typeof candidate.calories === "number") &&
    (candidate.price === null || typeof candidate.price === "number") &&
    typeof candidate.memo === "string" &&
    typeof candidate.genre === "string" &&
    typeof candidate.area === "string" &&
    typeof candidate.favorite === "boolean" &&
    typeof candidate.officialUrl === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string"
  );
}

export function loadMenus(): MenuEntry[] {
  if (typeof window === "undefined") {
    return seedMenus;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    // 初回利用時はダミーデータをそのまま保存してすぐ試せる状態にする。
    saveMenus(seedMenus);
    return seedMenus;
  }

  try {
    const parsed = JSON.parse(raw) as StoredPayload;

    if (
      parsed.version === 1 &&
      Array.isArray(parsed.menus) &&
      parsed.menus.every(isMenuEntry)
    ) {
      return parsed.menus;
    }
  } catch {
    saveMenus(seedMenus);
    return seedMenus;
  }

  saveMenus(seedMenus);
  return seedMenus;
}

export function saveMenus(menus: MenuEntry[]): void {
  if (typeof window === "undefined") {
    return;
  }

  const payload: StoredPayload = {
    version: 1,
    menus,
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function getStorageKey(): string {
  return STORAGE_KEY;
}
