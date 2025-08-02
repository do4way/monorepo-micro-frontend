'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
  currentApp: 'shell' | 'remote';
}

export const Layout: React.FC<LayoutProps> = ({ children, currentApp }) => {
  const { sidebarOpen, toggleSidebar, theme, setTheme, user, setUser } = useAppStore();
  const [pathname, setPathname] = useState('/');

  useEffect(() => {
    // Set pathname on client side
    if (typeof window !== 'undefined') {
      setPathname(window.location.pathname);
    }
  }, []);

  // Theme is now applied to html element via store and ThemeScript

  const handleLogin = () => {
    setUser({
      id: '1',
      name: '山田太郎',
      email: 'yamada@example.com',
    });
  };

  const handleLogout = () => {
    setUser(null);
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const navLinks = [
    { href: '/', label: '🏠 Shell App', app: 'shell' },
    { href: '/dashboard', label: '📊 ダッシュボード', app: 'shell' },
    { href: '/app1/', label: '⚡ Remote App', app: 'remote' },
    { href: '/app1/features', label: '🎯 機能ページ', app: 'remote' },
  ];

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="header-content">
          <button className="menu-toggle" onClick={toggleSidebar}>
            {sidebarOpen ? '✕' : '☰'}
          </button>
          <h1>🚀 Micro Frontend App</h1>
          <div className="header-actions">
            <button className="button secondary theme-toggle" onClick={toggleTheme}>
              {theme === 'light' ? '🌙 ダーク' : '☀️ ライト'}
            </button>
            {user ? (
              <div className="user-info">
                <span>ようこそ、{user.name}さん</span>
                <button className="button" onClick={handleLogout}>
                  ログアウト
                </button>
              </div>
            ) : (
              <button className="button" onClick={handleLogin}>
                ログイン
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="layout-body">
        <aside className={`layout-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <nav className="sidebar-nav">
            <h3>ナビゲーション</h3>
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a 
                    href={link.href}
                    className={link.app === currentApp && link.href.endsWith(pathname) ? 'active' : ''}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="sidebar-footer">
            <p>現在のアプリ: <strong>{currentApp === 'shell' ? 'Next.js' : 'Vite'}</strong></p>
          </div>
        </aside>

        <main className={`layout-main ${sidebarOpen ? 'sidebar-open' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
};