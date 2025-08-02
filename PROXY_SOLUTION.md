# プロキシベースの状態同期ソリューション

## 実装内容

### 1. **Remote App (Vite) の設定**
- `base: '/app1/'` を設定し、すべてのアセットが `/app1/` パスで提供されるように
- React Router の `basename="/app1"` を設定し、ルーティングが正しく動作するように

### 2. **Shell App (Next.js) のプロキシ設定**
```javascript
async rewrites() {
  return [
    {
      source: '/app1/:path*',
      destination: 'http://localhost:5173/app1/:path*',
    },
  ];
}
```
- `/app1/*` へのリクエストを Vite サーバー（localhost:5173）にプロキシ

### 3. **ナビゲーションの更新**
- すべてのリンクを相対パスに変更
- Shell App: `/`, `/dashboard`
- Remote App: `/app1`, `/app1/features`

## 結果

- 両方のアプリケーションが同一オリジン（http://localhost:3000）で動作
- localStorage が共有され、状態同期が正常に機能
- BroadcastChannel API も正常に動作

## アクセス方法

1. Shell App: http://localhost:3000
2. Remote App: http://localhost:3000/app1

## 状態同期のテスト

1. ブラウザで両方のアプリを開く（別タブまたは別ウィンドウ）
2. どちらかでカウンターを変更、テーマを切り替え、ログイン/ログアウトを実行
3. もう一方のアプリで即座に反映されることを確認

## 本番環境への展開

本番環境では、リバースプロキシ（nginx など）を使用して同様の設定を行うか、
両アプリを同じドメインの異なるパスで提供する必要があります。