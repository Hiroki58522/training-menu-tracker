import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { FormErrors, FormValues, MenuDraft, MenuEntry } from "../types";
import { calculatePfcSummary, safeParseNumber } from "../lib/pfc";
import { toFormValue } from "../lib/menuHelpers";

type MenuFormProps = {
  initialMenu?: MenuEntry | null;
  onCancel: () => void;
  onSubmit: (draft: MenuDraft) => void;
};

function toInitialValues(menu?: MenuEntry | null): FormValues {
  if (!menu) {
    return {
      storeName: "",
      itemName: "",
      protein: "",
      fat: "",
      carbs: "",
      calories: "",
      price: "",
      memo: "",
      genre: "",
      area: "",
      favorite: false,
      officialUrl: "",
    };
  }

  return {
    storeName: menu.storeName,
    itemName: menu.itemName,
    protein: toFormValue(menu.protein),
    fat: toFormValue(menu.fat),
    carbs: toFormValue(menu.carbs),
    calories: toFormValue(menu.calories),
    price: toFormValue(menu.price),
    memo: menu.memo,
    genre: menu.genre,
    area: menu.area,
    favorite: menu.favorite,
    officialUrl: menu.officialUrl,
  };
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.storeName.trim()) {
    errors.storeName = "店舗名は必須です。";
  }

  if (!values.itemName.trim()) {
    errors.itemName = "料理名は必須です。";
  }

  const numberFields: Array<{
    key: keyof FormValues;
    label: string;
    required?: boolean;
  }> = [
    { key: "protein", label: "タンパク質", required: true },
    { key: "fat", label: "脂質", required: true },
    { key: "carbs", label: "炭水化物", required: true },
    { key: "calories", label: "カロリー" },
    { key: "price", label: "価格" },
  ];

  for (const field of numberFields) {
    const raw = values[field.key];

    if (typeof raw !== "string") {
      continue;
    }

    if (!raw.trim()) {
      if (field.required) {
        errors[field.key] = `${field.label}は必須です。`;
      }

      continue;
    }

    const parsed = Number(raw);

    if (!Number.isFinite(parsed)) {
      errors[field.key] = `${field.label}は数値で入力してください。`;
      continue;
    }

    if (parsed < 0) {
      errors[field.key] = `${field.label}は0以上で入力してください。`;
    }
  }

  if (values.officialUrl.trim()) {
    try {
      new URL(values.officialUrl);
    } catch {
      errors.officialUrl = "URLの形式が正しくありません。";
    }
  }

  return errors;
}

function FieldError({ error }: { error?: string }) {
  if (!error) {
    return null;
  }

  return <p className="field-error">{error}</p>;
}

type InputFieldProps = {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

function InputField({ label, required, error, children }: InputFieldProps) {
  return (
    <label className="form-field">
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      {children}
      <FieldError error={error} />
    </label>
  );
}

export function MenuForm({ initialMenu, onCancel, onSubmit }: MenuFormProps) {
  const [values, setValues] = useState<FormValues>(toInitialValues(initialMenu));
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setValues(toInitialValues(initialMenu));
    setErrors({});
  }, [initialMenu]);

  const pfc = calculatePfcSummary(
    safeParseNumber(values.protein) ?? 0,
    safeParseNumber(values.fat) ?? 0,
    safeParseNumber(values.carbs) ?? 0,
  );

  function updateField<Key extends keyof FormValues>(key: Key, value: FormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // 入力UIでは文字列で持ち、保存直前に必要な型へ変換する。
    onSubmit({
      storeName: values.storeName.trim(),
      itemName: values.itemName.trim(),
      protein: Number(values.protein),
      fat: Number(values.fat),
      carbs: Number(values.carbs),
      calories: safeParseNumber(values.calories),
      price: safeParseNumber(values.price),
      memo: values.memo.trim(),
      genre: values.genre.trim(),
      area: values.area.trim(),
      favorite: values.favorite,
      officialUrl: values.officialUrl.trim(),
    });
  }

  return (
    <div className="modal-backdrop" onClick={onCancel} role="presentation">
      <section
        aria-modal="true"
        className="modal-card form-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">{initialMenu ? "メニュー編集" : "新規登録"}</p>
            <h2>{initialMenu ? "登録内容を更新" : "外食メニューを追加"}</h2>
          </div>
          <button className="icon-button" onClick={onCancel} type="button">
            閉じる
          </button>
        </div>

        <form className="menu-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <InputField error={errors.storeName} label="店舗名" required>
              <input
                value={values.storeName}
                onChange={(event) => updateField("storeName", event.target.value)}
                placeholder="例: 大戸屋"
                type="text"
              />
            </InputField>

            <InputField error={errors.itemName} label="料理名" required>
              <input
                value={values.itemName}
                onChange={(event) => updateField("itemName", event.target.value)}
                placeholder="例: 鶏むね肉のグリル"
                type="text"
              />
            </InputField>

            <InputField error={errors.protein} label="タンパク質 (g)" required>
              <input
                value={values.protein}
                onChange={(event) => updateField("protein", event.target.value)}
                inputMode="decimal"
                min="0"
                step="0.1"
                type="number"
              />
            </InputField>

            <InputField error={errors.fat} label="脂質 (g)" required>
              <input
                value={values.fat}
                onChange={(event) => updateField("fat", event.target.value)}
                inputMode="decimal"
                min="0"
                step="0.1"
                type="number"
              />
            </InputField>

            <InputField error={errors.carbs} label="炭水化物 (g)" required>
              <input
                value={values.carbs}
                onChange={(event) => updateField("carbs", event.target.value)}
                inputMode="decimal"
                min="0"
                step="0.1"
                type="number"
              />
            </InputField>

            <InputField error={errors.calories} label="カロリー (任意)">
              <input
                value={values.calories}
                onChange={(event) => updateField("calories", event.target.value)}
                inputMode="decimal"
                min="0"
                step="0.1"
                type="number"
              />
            </InputField>

            <InputField error={errors.price} label="価格 (円・任意)">
              <input
                value={values.price}
                onChange={(event) => updateField("price", event.target.value)}
                inputMode="decimal"
                min="0"
                step="1"
                type="number"
              />
            </InputField>

            <InputField label="店舗ジャンル">
              <input
                value={values.genre}
                onChange={(event) => updateField("genre", event.target.value)}
                placeholder="例: 定食"
                type="text"
              />
            </InputField>

            <InputField label="エリア">
              <input
                value={values.area}
                onChange={(event) => updateField("area", event.target.value)}
                placeholder="例: 名古屋駅"
                type="text"
              />
            </InputField>

            <InputField error={errors.officialUrl} label="公式サイトURL">
              <input
                value={values.officialUrl}
                onChange={(event) => updateField("officialUrl", event.target.value)}
                placeholder="https://example.com"
                type="url"
              />
            </InputField>

            <label className="favorite-toggle">
              <input
                checked={values.favorite}
                onChange={(event) => updateField("favorite", event.target.checked)}
                type="checkbox"
              />
              <span>お気に入りに追加する</span>
            </label>
          </div>

          <InputField label="メモ">
            <textarea
              rows={4}
              value={values.memo}
              onChange={(event) => updateField("memo", event.target.value)}
              placeholder="食べた感想や選び方のメモ"
            />
          </InputField>

          <section className="pfc-preview">
            <div className="panel-heading compact">
              <div>
                <h3>PFC 自動計算</h3>
                <p>比率は入力した P / F / C から自動算出します。</p>
              </div>
            </div>
            <div className="detail-highlights">
              <div>
                <span>P</span>
                <strong>
                  {(safeParseNumber(values.protein) ?? 0).toLocaleString("ja-JP", {
                    maximumFractionDigits: 1,
                  })}
                  g
                </strong>
                <small>{Math.round(pfc.proteinPercent)}%</small>
              </div>
              <div>
                <span>F</span>
                <strong>
                  {(safeParseNumber(values.fat) ?? 0).toLocaleString("ja-JP", {
                    maximumFractionDigits: 1,
                  })}
                  g
                </strong>
                <small>{Math.round(pfc.fatPercent)}%</small>
              </div>
              <div>
                <span>C</span>
                <strong>
                  {(safeParseNumber(values.carbs) ?? 0).toLocaleString("ja-JP", {
                    maximumFractionDigits: 1,
                  })}
                  g
                </strong>
                <small>{Math.round(pfc.carbsPercent)}%</small>
              </div>
              <div>
                <span>総カロリー</span>
                <strong>{Math.round(pfc.totalKcal)} kcal</strong>
                <small>PFC基準</small>
              </div>
            </div>
          </section>

          <div className="modal-actions">
            <button className="ghost-button" onClick={onCancel} type="button">
              キャンセル
            </button>
            <button className="primary-button" type="submit">
              {initialMenu ? "更新する" : "保存する"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
