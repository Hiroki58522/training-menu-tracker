import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { FilterState, SortOption } from "../types";

type FilterPanelProps = {
  filters: FilterState;
  genreOptions: string[];
  areaOptions: string[];
  resultCount: number;
  activeFilterCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
};

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "createdAt-desc", label: "登録日時が新しい順" },
  { value: "protein-desc", label: "タンパク質が多い順" },
  { value: "fat-asc", label: "脂質が少ない順" },
  { value: "carbs-asc", label: "炭水化物が少ない順" },
  { value: "calories-asc", label: "カロリーが少ない順" },
];

type FieldProps = {
  label: string;
  children: ReactNode;
};

function Field({ label, children }: FieldProps) {
  return (
    <label className="filter-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function FilterPanel({
  filters,
  genreOptions,
  areaOptions,
  resultCount,
  activeFilterCount,
  onChange,
  onReset,
}: FilterPanelProps) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  useEffect(() => {
    if (activeFilterCount > 0) {
      setIsAdvancedOpen(true);
    }
  }, [activeFilterCount]);

  return (
    <section className="panel filter-panel">
      <div className="panel-heading">
        <div>
          <h2>検索・絞り込み</h2>
          <p>{resultCount}件を表示中。検索は常時表示、詳細条件は必要な時だけ開けます。</p>
        </div>
        <div className="filter-header-actions">
          <span className="filter-count">
            {activeFilterCount > 0 ? `条件 ${activeFilterCount}件` : "条件なし"}
          </span>
          <button
            className="ghost-button filter-toggle-button"
            type="button"
            onClick={() => setIsAdvancedOpen((current) => !current)}
          >
            {isAdvancedOpen ? "詳細条件を閉じる" : "詳細条件を開く"}
          </button>
          <button className="ghost-button" type="button" onClick={onReset}>
            条件をリセット
          </button>
        </div>
      </div>

      <div className="filter-search-grid">
        <Field label="店舗名で検索">
          <input
            value={filters.storeQuery}
            onChange={(event) =>
              onChange({ ...filters, storeQuery: event.target.value })
            }
            placeholder="例: 大戸屋"
            type="search"
          />
        </Field>

        <Field label="料理名で検索">
          <input
            value={filters.itemQuery}
            onChange={(event) =>
              onChange({ ...filters, itemQuery: event.target.value })
            }
            placeholder="例: チキン"
            type="search"
          />
        </Field>

        <Field label="並び替え">
          <select
            value={filters.sortBy}
            onChange={(event) =>
              onChange({ ...filters, sortBy: event.target.value as SortOption })
            }
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="filter-quick-row">
        <label className="toggle-field quick-toggle">
          <input
            checked={filters.favoriteOnly}
            onChange={(event) =>
              onChange({ ...filters, favoriteOnly: event.target.checked })
            }
            type="checkbox"
          />
          <span>お気に入りのみ表示</span>
        </label>
      </div>

      <div className={`filter-advanced ${isAdvancedOpen ? "open" : ""}`}>
        <div className="filter-grid">
          <Field label="タンパク質 g 以上">
            <input
              value={filters.minProtein}
              onChange={(event) =>
                onChange({ ...filters, minProtein: event.target.value })
              }
              inputMode="decimal"
              min="0"
              step="0.1"
              type="number"
            />
          </Field>

          <Field label="脂質 g 以下">
            <input
              value={filters.maxFat}
              onChange={(event) =>
                onChange({ ...filters, maxFat: event.target.value })
              }
              inputMode="decimal"
              min="0"
              step="0.1"
              type="number"
            />
          </Field>

          <Field label="炭水化物 g 以上">
            <input
              value={filters.minCarbs}
              onChange={(event) =>
                onChange({ ...filters, minCarbs: event.target.value })
              }
              inputMode="decimal"
              min="0"
              step="0.1"
              type="number"
            />
          </Field>

          <Field label="炭水化物 g 以下">
            <input
              value={filters.maxCarbs}
              onChange={(event) =>
                onChange({ ...filters, maxCarbs: event.target.value })
              }
              inputMode="decimal"
              min="0"
              step="0.1"
              type="number"
            />
          </Field>

          <Field label="店舗ジャンル">
            <select
              value={filters.genre}
              onChange={(event) => onChange({ ...filters, genre: event.target.value })}
            >
              <option value="">すべて</option>
              {genreOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>

          <Field label="エリア">
            <select
              value={filters.area}
              onChange={(event) => onChange({ ...filters, area: event.target.value })}
            >
              <option value="">すべて</option>
              {areaOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>
    </section>
  );
}
