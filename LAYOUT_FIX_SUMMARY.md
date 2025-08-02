# レイアウト統一の修正内容

## 問題

Next.js（Shell App）とVite（Remote App）で同じLayoutコンポーネントを使用しているにも関わらず、表示が異なっていました。

### 原因

1. **Vite の index.css** が以下の競合するスタイルを含んでいた：
   - `body { display: flex; place-items: center; }` - コンテンツを中央寄せ
   - `#root { max-width: 1280px; text-align: center; }` - 幅制限とテキスト中央寄せ

2. **CSS変数の不一致**：
   - ダークモードのCSS変数が正しく適用されていなかった

## 修正内容

### 1. Remote App の index.css を簡素化
```css
/* 基本的なリセットのみ残す */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

#root {
  min-height: 100vh;
}
```

### 2. App.css のダークモード対応を修正
```css
body[data-theme='dark'] {
  background: #0a0a0a;
  color: #ffffff;
  --card-bg: #18181b;
  --card-border: #27272a;
  --text-primary: #ffffff;
  --text-secondary: #a1a1aa;
}
```

## 結果

- 両アプリケーションで統一されたレイアウトが表示される
- サイドバー、ヘッダー、メインコンテンツの配置が一致
- ダークモードでも正しくスタイルが適用される
- 状態同期も引き続き正常に動作

## アクセス方法

- Shell App: http://localhost:3000
- Remote App: http://localhost:3000/app1/

両方のアプリケーションで同じユーザー体験が提供されます。