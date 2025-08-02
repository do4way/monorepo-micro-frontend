# App Router 移行完了

## 移行内容

Next.js 15 の Pages Router から App Router への移行を完了しました。

### 主な変更点

1. **ディレクトリ構造**
   ```
   src/pages/           → src/app/
   ├── _app.tsx         → layout.tsx + ClientProvider.tsx
   ├── _document.tsx    → (削除)
   ├── index.tsx        → page.tsx
   └── dashboard.tsx    → dashboard/page.tsx
   ```

2. **新しいファイル構成**
   - `app/layout.tsx`: ルートレイアウト（metadata設定、HTML構造）
   - `app/ClientProvider.tsx`: クライアントサイドの初期化（Zustand rehydrate、クロスタブ同期）
   - `app/page.tsx`: ホームページ
   - `app/dashboard/page.tsx`: ダッシュボードページ
   - `app/dashboard/dashboard.module.css`: CSS Modules でのスタイリング
   - `app/globals.css`: グローバルスタイル

3. **技術的な改善点**
   - Server Components によるパフォーマンス向上
   - より良いレイアウトシステム
   - CSS Modules への移行（styled-jsx から）
   - 適切な 'use client' ディレクティブの使用

4. **維持された機能**
   - Zustand による状態管理
   - クロスタブ同期（localStorage + BroadcastChannel）
   - プロキシ経由でのアクセス（/app1/）
   - 共通レイアウトコンポーネント

## アクセス方法

- Shell App: http://localhost:3000
- Remote App: http://localhost:3000/app1/
- ダッシュボード: http://localhost:3000/dashboard

## 今後の改善点

1. React Server Components を活用したデータフェッチング
2. Streaming SSR の活用
3. Parallel Routes や Intercepting Routes の活用
4. エラーハンドリングの改善（error.tsx）
5. ローディング状態の改善（loading.tsx）