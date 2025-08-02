# 軽量マイクロフロントエンド アーキテクチャ

シンプルで軽量なマイクロフロントエンド実装のデモです。

## 特徴

- 🏗️ **共通レイアウト**: 統一されたUI/UXを提供
- 🔄 **状態共有**: Zustand + localStorage による簡単な状態同期
- 🚀 **独立デプロイ**: 各アプリを個別にデプロイ可能
- 🎯 **シンプルな実装**: 複雑な設定不要

## アーキテクチャ

```
monorepo-micro-apps/
├── packages/
│   ├── shared/          # 共通ライブラリ
│   │   ├── components/  # Layout コンポーネント
│   │   ├── store/       # Zustand ストア
│   │   └── types/       # TypeScript 型定義
│   ├── shell-app/       # Next.js メインアプリ
│   └── remote-app/      # Vite サブアプリ
```

## セットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

## アプリケーション

### Shell App (Next.js)
- **URL**: http://localhost:3000
- **ページ**:
  - `/` - ホーム
  - `/dashboard` - ダッシュボード

### Remote App (Vite)
- **URL**: http://localhost:5173
- **ページ**:
  - `/` - ホーム
  - `/features` - 機能ページ

## 実装の詳細

### 1. 共通レイアウト
すべてのアプリケーションが同じ Layout コンポーネントを使用し、統一されたナビゲーションとUIを提供します。

### 2. 状態管理
Zustand with persist を使用して、localStorage 経由で状態を共有します。
- **保存キー**: `app-storage`
- **共有される状態**: user, theme, sidebarOpen, counter

### 3. ナビゲーション
シンプルな `<a>` タグによるアプリ間の移動。各アプリは独自のルーティングを持ちます。

## 技術スタック

- **Monorepo**: npm workspaces + Lerna
- **Shell App**: Next.js 15 (Pages Router)
- **Remote App**: Vite + React Router
- **状態管理**: Zustand
- **言語**: TypeScript

## 利点

1. **シンプル**: Module Federation のような複雑な設定が不要
2. **軽量**: iframe やpostMessage のオーバーヘッドなし
3. **柔軟**: 各アプリが完全に独立
4. **拡張性**: 新しいアプリの追加が簡単

## 開発のヒント

- 新しいアプリを追加する場合は、`@monorepo/shared` をインポートして Layout でラップするだけ
- 状態の共有は localStorage を通じて自動的に行われる
- 各アプリは独自のビルドシステムとデプロイメントを持つことができる

## ドキュメント

- [アーキテクチャ概要](./docs/ARCHITECTURE.md)
- [技術選定の決定](./docs/TECHNICAL_DECISIONS.md)
- [グローバル状態管理](./docs/STATE_MANAGEMENT.md)
- [Sliceパターン実装ガイド](./docs/SLICE_PATTERN_GUIDE.md)
- [開発ガイドライン](./docs/DEVELOPMENT_GUIDE.md)