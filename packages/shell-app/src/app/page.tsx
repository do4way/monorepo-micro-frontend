'use client';

import { useAppStore } from '@monorepo/shared';

export default function HomePage() {
  const { counter, incrementCounter, decrementCounter, resetCounter } = useAppStore();
  return (
    <>
      <h1 style={{ marginBottom: '2rem' }}>
        🏠 Shell App ホーム
      </h1>
      <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        Next.js で構築されたメインアプリケーション。
        サイドバーのナビゲーションからアプリ間を移動できます。
      </p>
      
      <div className="grid">
        <div className="card">
          <h2>📊 共有カウンター</h2>
          <p className="counter-display">
            {counter}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="button" onClick={incrementCounter}>
              ➕ +1
            </button>
            <button className="button" onClick={decrementCounter}>
              ➖ -1
            </button>
            <button className="button secondary" onClick={resetCounter}>
              🔄 リセット
            </button>
          </div>
          <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            両アプリ間で同期される共有カウンター
          </p>
        </div>
        
        <div className="card">
          <h2>🎯 アプリの特徴</h2>
          <ul>
            <li>共通レイアウトでUI統一</li>
            <li>Zustand による状態共有</li>
            <li>シンプルなリンクでアプリ間移動</li>
            <li>localStorage で状態永続化</li>
          </ul>
        </div>

        <div className="card">
          <h2>🚀 技術スタック</h2>
          <ul>
            <li>Next.js 15 (App Router)</li>
            <li>TypeScript</li>
            <li>Zustand (状態管理)</li>
            <li>Monorepo (npm workspaces)</li>
          </ul>
        </div>
      </div>
    </>
  );
}