import type { KeyboardEvent } from "react";
import type { MenuEntry } from "../types";
import { calculatePfcSummary } from "../lib/pfc";
import { formatNumber } from "../lib/menuHelpers";

type MenuListProps = {
  menus: MenuEntry[];
  selectedId: string | null;
  onSelect: (menuId: string) => void;
  onToggleFavorite: (menuId: string) => void;
};

export function MenuList({
  menus,
  selectedId,
  onSelect,
  onToggleFavorite,
}: MenuListProps) {
  function handleCardKeyDown(
    event: KeyboardEvent<HTMLElement>,
    menuId: string,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(menuId);
    }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>登録メニュー一覧</h2>
          <p>{menus.length}件のメニューを表示中</p>
        </div>
      </div>

      {menus.length === 0 ? (
        <div className="empty-state">
          <h3>条件に合うメニューがありません</h3>
          <p>検索条件をゆるめるか、新しいメニューを登録してください。</p>
        </div>
      ) : (
        <div className="menu-list">
          {menus.map((menu) => {
            const summary = calculatePfcSummary(menu.protein, menu.fat, menu.carbs);

            return (
              <article
                key={menu.id}
                className={`menu-card ${selectedId === menu.id ? "selected" : ""}`}
                onClick={() => onSelect(menu.id)}
                onKeyDown={(event) => handleCardKeyDown(event, menu.id)}
                role="button"
                tabIndex={0}
              >
                <div className="menu-card-main">
                  <div className="menu-card-head">
                    <div>
                      <p className="menu-store">{menu.storeName}</p>
                      <h3>{menu.itemName}</h3>
                    </div>
                    <button
                      aria-label={menu.favorite ? "お気に入り解除" : "お気に入り登録"}
                      className={`favorite-button ${menu.favorite ? "active" : ""}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onToggleFavorite(menu.id);
                      }}
                      type="button"
                    >
                      {menu.favorite ? "★" : "☆"}
                    </button>
                  </div>

                  <div className="macro-grid">
                    <div>
                      <span>P</span>
                      <strong>{formatNumber(menu.protein, "g")}</strong>
                    </div>
                    <div>
                      <span>F</span>
                      <strong>{formatNumber(menu.fat, "g")}</strong>
                    </div>
                    <div>
                      <span>C</span>
                      <strong>{formatNumber(menu.carbs, "g")}</strong>
                    </div>
                    <div>
                      <span>kcal</span>
                      <strong>{formatNumber(menu.calories)}</strong>
                    </div>
                  </div>

                  <div className="card-meta-row">
                    <span className="pill">{menu.genre || "ジャンル未設定"}</span>
                    <span className="pill">{menu.area || "エリア未設定"}</span>
                    <span className="pfc-pill">
                      PFC {Math.round(summary.proteinPercent)} / {Math.round(summary.fatPercent)} /{" "}
                      {Math.round(summary.carbsPercent)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
