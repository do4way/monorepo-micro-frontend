# フラッシュフリー ダークモード実装

## 実装内容

Next.js App Router でページロード時のテーマフラッシュを完全に防ぐ実装を完了しました。

### 主な実装ポイント

1. **インラインスクリプト（ThemeScript）**
   - メインのReactアプリがロードされる前に実行
   - localStorage からテーマを読み取り、即座に `<html>` タグに適用
   - システムテーマ設定のフォールバック対応

2. **Cookie によるSSR対応**
   - テーマ設定を Cookie にも保存（365日間有効）
   - サーバー側で Cookie を読み取り、初期レンダリング時に適用
   - `js-cookie` パッケージを使用

3. **CSS セレクタの更新**
   - `body[data-theme='dark']` → `html[data-theme='dark']`
   - より早い段階でスタイルが適用される

4. **Store の改善**
   - setTheme 関数で Cookie と DOM の両方を更新
   - 即座に `document.documentElement` に反映

### 技術的な詳細

#### ThemeScript.tsx
```typescript
// localStorage と システム設定からテーマを判定
// React ハイドレーション前に実行される
```

#### RootLayout.tsx
```typescript
// Cookie からテーマを読み取り（SSR対応）
// <html> タグに初期テーマを設定
// ThemeScript をレンダリング
```

#### useAppStore.ts
```typescript
// Cookie と localStorage の両方を更新
// DOM に即座に反映
```

### 結果

- ✅ ページロード時のフラッシュが完全に解消
- ✅ SSR でも正しいテーマで初期表示
- ✅ クロスタブ同期も引き続き機能
- ✅ システムテーマ設定の検出対応

### ベストプラクティスとの一致

1. **インラインスクリプトの使用** ✅
2. **Cookie によるサーバーサイド対応** ✅
3. **html タグへの適用** ✅
4. **ブロッキングを最小限に** ✅

これにより、Next.js App Router のベストプラクティスに沿った、完全にフラッシュフリーなダークモード実装が実現されました。