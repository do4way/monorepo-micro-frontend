import { useAppStore } from '@monorepo/shared';

export default function Home() {
  const { counter, incrementCounter, decrementCounter, toggleSidebar, sidebarOpen } = useAppStore();

  return (
    <>
      <h1 style={{ marginBottom: '2rem' }}>
        ⚡ Remote App ホーム
      </h1>
      <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        Vite で構築されたリモートアプリケーション。
        Shell App と同じ状態を共有しています。
      </p>
      
      <div className="grid">
        <div className="card">
          <h2>🎮 アクション</h2>
          <div className="button-group">
            <button className="button" onClick={incrementCounter}>
              ➕ カウンター増加
            </button>
            <button className="button" onClick={decrementCounter}>
              ➖ カウンター減少
            </button>
            <button className="button secondary" onClick={toggleSidebar}>
              📱 サイドバー切替
            </button>
          </div>
          <div className="status-info">
            <p>カウンター: <strong>{counter}</strong></p>
            <p>サイドバー: <strong>{sidebarOpen ? '開' : '閉'}</strong></p>
          </div>
        </div>

        <div className="card">
          <h2>🚀 技術スタック</h2>
          <ul>
            <li>Vite (高速ビルドツール)</li>
            <li>React 18</li>
            <li>React Router v6</li>
            <li>TypeScript</li>
          </ul>
        </div>

        <div className="card">
          <h2>✨ 特徴</h2>
          <ul>
            <li>Shell App と状態を共有</li>
            <li>独立したデプロイ可能</li>
            <li>高速な開発体験</li>
            <li>シンプルな構成</li>
          </ul>
        </div>
      </div>

    </>
  );
}