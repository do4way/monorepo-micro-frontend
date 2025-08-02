import { useAppStore } from '@monorepo/shared';

export default function Features() {
  const { user, theme, counter } = useAppStore();

  return (
    <>
      <h1 style={{ marginBottom: '2rem' }}>
        🎯 機能ページ
      </h1>
      
      <div className="grid">
        <div className="card">
          <h2>📊 リアルタイム同期</h2>
          <p style={{ marginBottom: '1rem' }}>
            Shell App と Remote App 間でリアルタイムに状態が同期されます。
          </p>
          <div className="sync-demo">
            <div className="sync-item">
              <span>現在のカウンター:</span>
              <span className="value">{counter}</span>
            </div>
            <div className="sync-item">
              <span>テーマ:</span>
              <span className="value">{theme === 'light' ? '☀️ ライト' : '🌙 ダーク'}</span>
            </div>
            <div className="sync-item">
              <span>ユーザー:</span>
              <span className="value">{user ? user.name : '未ログイン'}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>🔧 実装の詳細</h2>
          <ul>
            <li><strong>状態管理:</strong> Zustand with persist</li>
            <li><strong>ストレージ:</strong> localStorage</li>
            <li><strong>同期キー:</strong> "app-storage"</li>
            <li><strong>永続化対象:</strong> user, theme, sidebarOpen</li>
          </ul>
        </div>

        <div className="card">
          <h2>💡 使用例</h2>
          <ul>
            <li>ユーザー設定の共有</li>
            <li>アプリ間でのセッション管理</li>
            <li>テーマやレイアウトの統一</li>
            <li>カートやお気に入りの同期</li>
          </ul>
        </div>
      </div>

      <div className="info-section">
        <h2>🌐 マイクロフロントエンドのメリット</h2>
        <div className="benefits-grid">
          <div className="benefit">
            <h3>🚀 独立開発</h3>
            <p>各チームが独立して開発・デプロイ可能</p>
          </div>
          <div className="benefit">
            <h3>🔧 技術選択の自由</h3>
            <p>アプリごとに最適な技術スタックを選択</p>
          </div>
          <div className="benefit">
            <h3>📦 段階的な移行</h3>
            <p>レガシーシステムから段階的に移行可能</p>
          </div>
          <div className="benefit">
            <h3>🎯 フォーカス</h3>
            <p>各チームが専門領域に集中できる</p>
          </div>
        </div>
      </div>

    </>
  );
}