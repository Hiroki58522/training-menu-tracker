import type { MenuEntry } from "../types";
import { calculatePfcSummary } from "../lib/pfc";
import { formatDate, formatNumber } from "../lib/menuHelpers";

type MenuDetailProps = {
  menu: MenuEntry;
  onClose: () => void;
  onEdit: (menu: MenuEntry) => void;
  onDelete: (menuId: string) => void;
};

type InfoRowProps = {
  label: string;
  value: string;
};

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="info-row">
      <dt>{label}</dt>
      <dd>{value || "-"}</dd>
    </div>
  );
}

export function MenuDetail({ menu, onClose, onEdit, onDelete }: MenuDetailProps) {
  const pfc = calculatePfcSummary(menu.protein, menu.fat, menu.carbs);

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section
        aria-modal="true"
        className="modal-card detail-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">{menu.storeName}</p>
            <h2>{menu.itemName}</h2>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            閉じる
          </button>
        </div>

        <div className="detail-highlights">
          <div>
            <span>P</span>
            <strong>{formatNumber(menu.protein, "g")}</strong>
            <small>{Math.round(pfc.proteinPercent)}%</small>
          </div>
          <div>
            <span>F</span>
            <strong>{formatNumber(menu.fat, "g")}</strong>
            <small>{Math.round(pfc.fatPercent)}%</small>
          </div>
          <div>
            <span>C</span>
            <strong>{formatNumber(menu.carbs, "g")}</strong>
            <small>{Math.round(pfc.carbsPercent)}%</small>
          </div>
          <div>
            <span>PFC kcal</span>
            <strong>{formatNumber(pfc.totalKcal)}</strong>
            <small>入力PFCから自動計算</small>
          </div>
        </div>

        <dl className="detail-grid">
          <InfoRow label="店舗名" value={menu.storeName} />
          <InfoRow label="料理名" value={menu.itemName} />
          <InfoRow label="タンパク質" value={formatNumber(menu.protein, "g")} />
          <InfoRow label="脂質" value={formatNumber(menu.fat, "g")} />
          <InfoRow label="炭水化物" value={formatNumber(menu.carbs, "g")} />
          <InfoRow label="カロリー" value={formatNumber(menu.calories, " kcal")} />
          <InfoRow label="価格" value={menu.price === null ? "-" : `${formatNumber(menu.price)}円`} />
          <InfoRow label="店舗ジャンル" value={menu.genre} />
          <InfoRow label="エリア" value={menu.area} />
          <InfoRow label="お気に入り" value={menu.favorite ? "登録済み" : "未登録"} />
          <InfoRow label="登録日時" value={formatDate(menu.createdAt)} />
          <InfoRow label="更新日時" value={formatDate(menu.updatedAt)} />
          <InfoRow label="公式サイトURL" value={menu.officialUrl} />
          <InfoRow label="メモ" value={menu.memo} />
        </dl>

        <div className="modal-actions">
          <button className="secondary-button" onClick={() => onEdit(menu)} type="button">
            編集する
          </button>
          <button
            className="danger-button"
            onClick={() => onDelete(menu.id)}
            type="button"
          >
            削除する
          </button>
        </div>
      </section>
    </div>
  );
}
