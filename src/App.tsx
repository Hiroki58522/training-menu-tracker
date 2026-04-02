import { useEffect, useState } from "react";
import { FilterPanel } from "./components/FilterPanel";
import { MenuDetail } from "./components/MenuDetail";
import { MenuForm } from "./components/MenuForm";
import { MenuList } from "./components/MenuList";
import { usePwaInstall } from "./hooks/usePwaInstall";
import {
  collectOptions,
  countActiveFilters,
  defaultFilters,
  emptyDraft,
  filterMenus,
  sortMenus,
} from "./lib/menuHelpers";
import { menuRepository } from "./lib/menuRepository";
import type { FilterState, MenuDraft, MenuEntry } from "./types";

type ModalState =
  | { type: "create" }
  | { type: "detail"; menuId: string }
  | { type: "edit"; menuId: string }
  | null;

function createMenu(draft: MenuDraft): MenuEntry {
  const now = new Date().toISOString();

  return {
    ...emptyDraft,
    ...draft,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
}

function updateMenu(existing: MenuEntry, draft: MenuDraft): MenuEntry {
  return {
    ...existing,
    ...draft,
    updatedAt: new Date().toISOString(),
  };
}

function App() {
  const [menus, setMenus] = useState<MenuEntry[]>([]);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [modal, setModal] = useState<ModalState>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  useEffect(() => {
    let ignore = false;

    async function initializeMenus() {
      const initialMenus = await menuRepository.load();

      if (ignore) {
        return;
      }

      setMenus(initialMenus);
      setIsLoaded(true);
    }

    void initializeMenus();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    // 永続化処理はリポジトリに集約し、保存先の差し替えをしやすくする。
    void menuRepository.save(menus);
  }, [isLoaded, menus]);

  const filteredMenus = sortMenus(filterMenus(menus, filters), filters.sortBy);
  const activeFilterCount = countActiveFilters(filters);
  const selectedMenu =
    modal?.type === "detail" || modal?.type === "edit"
      ? menus.find((menu) => menu.id === modal.menuId) ?? null
      : null;

  const genreOptions = collectOptions(menus, "genre");
  const areaOptions = collectOptions(menus, "area");
  const favoriteCount = menus.filter((menu) => menu.favorite).length;

  function closeModal() {
    setModal(null);
  }

  function handleCreate(draft: MenuDraft) {
    const nextMenu = createMenu(draft);
    setMenus((current) => [nextMenu, ...current]);
    setModal({ type: "detail", menuId: nextMenu.id });
  }

  function handleUpdate(draft: MenuDraft) {
    if (modal?.type !== "edit") {
      return;
    }

    setMenus((current) =>
      current.map((menu) =>
        menu.id === modal.menuId ? updateMenu(menu, draft) : menu,
      ),
    );
    setModal({ type: "detail", menuId: modal.menuId });
  }

  function handleDelete(menuId: string) {
    const target = menus.find((menu) => menu.id === menuId);

    if (!target) {
      return;
    }

    const confirmed = window.confirm(
      `「${target.storeName} / ${target.itemName}」を削除しますか？`,
    );

    if (!confirmed) {
      return;
    }

    setMenus((current) => current.filter((menu) => menu.id !== menuId));
    setModal(null);
  }

  function toggleFavorite(menuId: string) {
    setMenus((current) =>
      current.map((menu) =>
        menu.id === menuId
          ? { ...menu, favorite: !menu.favorite, updatedAt: new Date().toISOString() }
          : menu,
      ),
    );
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">筋トレ向け外食メモ</p>
          <h1>外食PFCメモ</h1>
          <p className="hero-copy">
            高たんぱく・低脂質な外食メニューを、あとで迷わず見返せるようにするローカル保存アプリです。
          </p>
        </div>

        <div className="hero-stats">
          <article className="stat-card">
            <span>登録メニュー</span>
            <strong>{isLoaded ? menus.length : "-"}</strong>
          </article>
          <article className="stat-card">
            <span>お気に入り</span>
            <strong>{isLoaded ? favoriteCount : "-"}</strong>
          </article>
          <article className="stat-card wide">
            <span>保存先</span>
            <strong>{menuRepository.label}</strong>
            <small>{menuRepository.detail}</small>
          </article>
        </div>
      </header>

      <div className="toolbar">
        <div className="toolbar-actions">
          {canInstall ? (
            <button className="ghost-button" onClick={() => void promptInstall()} type="button">
              ホーム画面に追加
            </button>
          ) : null}

          {isInstalled ? (
            <span className="install-status">ホーム画面追加済み</span>
          ) : null}

          <button
            className="primary-button"
            onClick={() => setModal({ type: "create" })}
            type="button"
          >
            新規登録
          </button>
        </div>
      </div>

      <main className="page-grid">
        <FilterPanel
          activeFilterCount={activeFilterCount}
          areaOptions={areaOptions}
          filters={filters}
          genreOptions={genreOptions}
          onChange={setFilters}
          onReset={() => setFilters(defaultFilters)}
          resultCount={filteredMenus.length}
        />

        <MenuList
          menus={filteredMenus}
          onSelect={(menuId) => setModal({ type: "detail", menuId })}
          onToggleFavorite={toggleFavorite}
          selectedId={selectedMenu?.id ?? null}
        />
      </main>

      {modal?.type === "create" ? (
        <MenuForm onCancel={closeModal} onSubmit={handleCreate} />
      ) : null}

      {modal?.type === "edit" && selectedMenu ? (
        <MenuForm
          initialMenu={selectedMenu}
          onCancel={() => setModal({ type: "detail", menuId: selectedMenu.id })}
          onSubmit={handleUpdate}
        />
      ) : null}

      {modal?.type === "detail" && selectedMenu ? (
        <MenuDetail
          menu={selectedMenu}
          onClose={closeModal}
          onDelete={handleDelete}
          onEdit={(menu) => setModal({ type: "edit", menuId: menu.id })}
        />
      ) : null}
    </div>
  );
}

export default App;
