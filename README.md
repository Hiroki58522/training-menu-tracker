# 外食PFCメモ

筋トレ中に使いやすい、高たんぱく・低脂質な外食メニュー記録アプリです。  
React + TypeScript + Vite で作成したフロントエンドのみのブラウザアプリで、データはブラウザの `localStorage` に保存されます。

## 主な機能

- 外食メニューの新規登録・編集・削除
- 店舗名 / 料理名での検索
- タンパク質・脂質・炭水化物・お気に入り・ジャンル・エリアでの絞り込み
- タンパク質順、脂質順、炭水化物順、カロリー順、登録日時順の並び替え
- PFC バランスの自動計算表示
- 初回起動時にダミーデータを自動投入
- スマホ優先のレスポンシブUI
- 狭い画面ではカード中心で閲覧しやすい一覧表示
- 検索欄を常時表示し、詳細な絞り込み条件はスマホで折りたたみ可能
- PWA 対応済み。ホーム画面追加とオフライン起動に対応
- 保存処理をリポジトリ層にまとめ、Firebase / Supabase へ移行しやすい構成

## 技術構成

- React 18
- TypeScript
- Vite 5
- CSS（外部UIライブラリなし）

## 起動方法

1. 依存関係をインストールします。

```bash
npm install
```

2. 開発サーバーを起動します。

```bash
npm run dev
```

3. ブラウザで表示されたローカルURLを開きます。

## ビルド方法

```bash
npm run build
```

## スマホでいつでも開けるようにする方法

このアプリは PWA 対応済みなので、Web に公開すればスマホのホーム画面からアプリのように開けます。  
公開先は `Vercel` がもっとも簡単です。

### 1. GitHub にこのプロジェクトを置く

`Vercel` で公開するには、まず GitHub にこのフォルダをアップロードします。

### 2. Vercel に取り込む

1. `https://vercel.com/` にログイン
2. `Add New` → `Project`
3. GitHub のこのリポジトリを選択
4. Framework Preset が `Vite` になっていることを確認
5. `Deploy` を押す

通常は追加設定なしで公開できます。

### 3. スマホで開く

公開後に発行された URL をスマホで開きます。

- Android Chrome: メニューから「ホーム画面に追加」
- iPhone Safari: 共有メニューから「ホーム画面に追加」

これでホーム画面からいつでも起動できます。

### 4. 保存データについて

このアプリのデータはブラウザの `localStorage` に保存されます。

- 同じスマホ・同じブラウザでは保存が残る
- PC とスマホの間では自動同期されない
- ブラウザのデータ削除をすると消える可能性がある

PC とスマホで同じデータを共有したい場合は、将来的に Firebase / Supabase などのクラウド保存対応が必要です。

## 使い方

1. 一覧画面右上の「新規登録」からメニューを追加します。
2. 上部の検索・絞り込み欄で、店名や栄養条件から候補を絞ります。
3. 一覧カードを押すと詳細を確認できます。
4. 詳細画面から編集・削除ができます。
5. 星ボタンでお気に入りをすぐ切り替えられます。

## 登録項目

### 必須

- 店舗名
- 料理名
- タンパク質量
- 脂質量
- 炭水化物量

### 任意

- カロリー
- 価格
- メモ
- 店舗ジャンル
- エリア
- お気に入り
- 公式サイトURL

## データ保存仕様

- 保存先: ブラウザの `localStorage`
- キー名: `training-menu-tracker:v1`
- 初回アクセス時はダミーデータを自動登録
- ブラウザを閉じてもデータは保持
- 同じブラウザ・同じ端末内で利用可能
- 保存処理は `src/lib/menuRepository.ts` を経由するため、将来は実装差し替えでクラウド保存へ移行可能

## スマホ対応方針

- 一覧はカードレイアウトを基本にし、狭い画面でも横スクロール不要
- 店舗名検索、料理名検索、並び替えは常に見える位置に配置
- 数値条件やジャンル・エリア絞り込みはスマホで開閉できる構成
- モーダル幅や余白はスマホサイズを優先して調整

## PWA 対応

- `src/lib/pwa.ts` で `service worker` を登録
- `public/sw.js` でアプリシェルを事前キャッシュし、主要リソースは stale-while-revalidate で更新
- 初回アクセス後はオフラインでもアプリを起動可能
- `public/manifest.webmanifest` に `name` `short_name` `icons` `start_url` `display` を設定
- Android 系ブラウザでは「ホーム画面に追加」ボタンからインストール可能
- iPhone / iPad は共有メニューからホーム画面追加に対応

## バリデーション

- 必須項目が空なら保存不可
- 数値項目は数値のみ
- タンパク質・脂質・炭水化物は `0` 以上
- URL入力時は形式チェックあり
- 削除時は確認ダイアログを表示

## ディレクトリ構成

```text
.
├─ src
│  ├─ components
│  │  ├─ FilterPanel.tsx
│  │  ├─ MenuDetail.tsx
│  │  ├─ MenuForm.tsx
│  │  └─ MenuList.tsx
│  ├─ lib
│  │  ├─ menuHelpers.ts
│  │  ├─ menuRepository.ts
│  │  ├─ pwa.ts
│  │  ├─ pfc.ts
│  │  ├─ seedMenus.ts
│  │  └─ storage.ts
│  ├─ hooks
│  │  └─ usePwaInstall.ts
│  ├─ App.tsx
│  ├─ main.tsx
│  ├─ styles.css
│  └─ types.ts
├─ index.html
├─ package.json
├─ public
│  ├─ icons
│  │  ├─ apple-touch-icon.png
│  │  ├─ icon-192.png
│  │  ├─ icon-512.png
│  │  └─ icon-maskable-512.png
│  ├─ manifest.webmanifest
│  └─ sw.js
├─ tsconfig.json
├─ tsconfig.node.json
├─ vite.config.ts
└─ README.md
```

## 主要な設計意図

- MVP を優先し、バックエンドなしで完結する構成にしました。
- 一覧、詳細、登録・編集をシンプルなモーダル導線でつなぎ、日常利用で迷いにくくしています。
- 将来のクラウド保存や CSV 対応を見据え、データ型・保存処理・UI を分離しました。
- `menuRepository` を境界にしているため、`localStorage` から Firebase / Supabase へ移るときに UI 側の変更を最小化しやすくしています。
- PFC 計算は入力された P / F / C を基準にし、任意入力のカロリー値とは独立して扱っています。
