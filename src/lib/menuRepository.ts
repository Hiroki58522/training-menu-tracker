import type { DataSourceKind, MenuEntry } from "../types";
import { getStorageKey, loadMenus, saveMenus } from "./storage";

export type MenuRepository = {
  kind: DataSourceKind;
  label: string;
  detail: string;
  load: () => Promise<MenuEntry[]>;
  save: (menus: MenuEntry[]) => Promise<void>;
};

// ここを差し替えれば、将来的に Firebase / Supabase へ移行しやすい構成にしている。
export const menuRepository: MenuRepository = {
  kind: "localStorage",
  label: "localStorage",
  detail: getStorageKey(),
  async load() {
    return loadMenus();
  },
  async save(menus) {
    saveMenus(menus);
  },
};
