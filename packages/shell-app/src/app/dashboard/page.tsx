'use client';

import { useAppStore } from '@monorepo/shared';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const { user, counter, theme, sidebarOpen } = useAppStore();

  return (
    <>
      <h1 style={{ marginBottom: '2rem' }}>
        📊 ダッシュボード
      </h1>
      
      <div className="grid">
        <div className="card">
          <h2>📈 現在の状態</h2>
          <div className={styles.statContainer}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>カウンター値:</span>
              <span className={styles.statValue}>{counter}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>テーマ:</span>
              <span className={styles.statValue}>{theme === 'light' ? 'ライト' : 'ダーク'}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>サイドバー:</span>
              <span className={styles.statValue}>{sidebarOpen ? '開いている' : '閉じている'}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>👤 ユーザー情報</h2>
          {user ? (
            <div className={styles.userInfo}>
              <p><strong>名前:</strong> {user.name}</p>
              <p><strong>メール:</strong> {user.email}</p>
              <p><strong>ID:</strong> {user.id}</p>
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>
              ログインしていません
            </p>
          )}
        </div>

        <div className="card">
          <h2>💾 データ永続化</h2>
          <p style={{ lineHeight: '1.6' }}>
            すべての状態は localStorage に保存され、
            ブラウザをリロードしても維持されます。
            両アプリ間で同じキーを使用しているため、
            状態が共有されます。
          </p>
        </div>
      </div>
    </>
  );
}