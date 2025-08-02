# 状態同期ソリューション

## 実装された同期メカニズム

### 1. **Zustand Store の修正**
- `partialize` 関数を更新して、`counter` も永続化対象に追加
- これにより、すべての状態が localStorage に保存されるようになりました

### 2. **Cross-Tab Sync Hook の実装**
`useCrossTabSync` フックを作成し、以下の機能を実装：

#### Storage Event Listener
- 他のタブ/ウィンドウからの localStorage 変更を検出
- 変更を検出したら、現在のタブの Zustand store を更新

#### BroadcastChannel API
- より信頼性の高いクロスタブ通信を提供
- リアルタイムで状態変更を他のタブに通知
- Storage Event のフォールバックとして機能

### 3. **両アプリケーションへの適用**
- Shell App (`_app.tsx`) と Remote App (`App.tsx`) の両方で `useCrossTabSync` を使用
- これにより、両アプリケーション間で自動的に状態が同期されます

## 動作原理

1. **状態変更時**：
   - Zustand が状態を localStorage に保存
   - BroadcastChannel 経由で他のタブに通知

2. **他のタブでの受信**：
   - Storage Event または BroadcastChannel メッセージを受信
   - 受信した状態で自身の Zustand store を更新

3. **同期される状態**：
   - `user`: ユーザー情報
   - `theme`: テーマ設定
   - `sidebarOpen`: サイドバーの開閉状態
   - `counter`: カウンター値

## 使用方法

両方のアプリケーションを開いて、以下をテスト：

1. Shell App (http://localhost:3000) でカウンターを増減
2. Remote App (http://localhost:5173) でカウンターが同期されることを確認
3. テーマ切替、ログイン/ログアウト、サイドバー開閉も同様に同期されます

## 技術的な詳細

- **localStorage key**: `app-storage`
- **BroadcastChannel name**: `app-state-sync`
- **同期方法**: 双方向（どちらのアプリからの変更も他方に反映）
- **ブラウザサポート**: Storage Event は全ブラウザ対応、BroadcastChannel は一部ブラウザのみ