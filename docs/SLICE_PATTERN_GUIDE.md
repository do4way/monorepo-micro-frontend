# Zustand Sliceパターン実装ガイド

## 目次
- [概要](#概要)
- [Sliceパターンの利点](#sliceパターンの利点)
- [実装構造](#実装構造)
- [グローバルSlice](#グローバルslice)
- [アプリケーション固有Slice](#アプリケーション固有slice)
- [実装例](#実装例)
- [ベストプラクティス](#ベストプラクティス)

## 概要

本プロジェクトでは、Zustandのsliceパターンを採用し、状態管理を以下の3つのレベルに分離しています：

1. **グローバル状態** - 全マイクロアプリで共有される永続化状態
2. **アプリ固有状態** - 各マイクロアプリ専用の非永続化状態
3. **コンポーネント状態** - React標準のuseState/useReducer

## Sliceパターンの利点

- **モジュール性**: 各sliceが独立したモジュールとして機能
- **再利用性**: sliceを異なるストアで組み合わせ可能
- **型安全性**: 完全なTypeScript型サポート
- **保守性**: 機能ごとに分離されたコード
- **テスタビリティ**: 各sliceを独立してテスト可能

## 実装構造

```
packages/
├── shared/
│   └── src/
│       └── store/
│           ├── slices/
│           │   ├── index.ts          # Slice エクスポート
│           │   ├── userSlice.ts      # ユーザー管理
│           │   ├── themeSlice.ts     # テーマ管理
│           │   ├── uiSlice.ts        # UI状態管理
│           │   └── counterSlice.ts   # カウンター機能
│           └── useAppStore.ts        # グローバルストア
├── shell-app/
│   └── src/
│       └── store/
│           ├── slices/
│           │   └── shellAppSlice.ts  # Shell App固有
│           └── useShellStore.ts      # Shell Appストア
└── remote-app/
    └── src/
        └── store/
            ├── slices/
            │   └── remoteAppSlice.ts # Remote App固有
            └── useRemoteStore.ts     # Remote Appストア
```

## グローバルSlice

### UserSlice - ユーザー認証管理

```typescript
// packages/shared/src/store/slices/userSlice.ts
import { StateCreator } from 'zustand';
import { User } from '../../types';

export interface UserSlice {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const createUserSlice: StateCreator<
  UserSlice,
  [],
  [],
  UserSlice
> = (set) => ({
  user: null,
  isAuthenticated: false,
  
  setUser: (user) => 
    set(() => ({
      user,
      isAuthenticated: !!user,
    })),
  
  logout: () => 
    set(() => ({
      user: null,
      isAuthenticated: false,
    })),
});
```

### ThemeSlice - テーマとCookie同期

```typescript
// packages/shared/src/store/slices/themeSlice.ts
import { StateCreator } from 'zustand';
import Cookies from 'js-cookie';

export interface ThemeSlice {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

const isClient = typeof window !== 'undefined';

export const createThemeSlice: StateCreator<
  ThemeSlice,
  [],
  [],
  ThemeSlice
> = (set) => ({
  theme: 'light',
  
  setTheme: (theme) => {
    // SSR対応のためのCookie同期
    if (isClient) {
      Cookies.set('theme', theme, { expires: 365, sameSite: 'lax' });
      document.documentElement.setAttribute('data-theme', theme);
    }
    set(() => ({ theme }));
  },
  
  toggleTheme: () => 
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      if (isClient) {
        Cookies.set('theme', newTheme, { expires: 365, sameSite: 'lax' });
        document.documentElement.setAttribute('data-theme', newTheme);
      }
      return { theme: newTheme };
    }),
});
```

### グローバルストアの統合

```typescript
// packages/shared/src/store/useAppStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { 
  createUserSlice, UserSlice,
  createThemeSlice, ThemeSlice,
  createUISlice, UISlice,
  createCounterSlice, CounterSlice
} from './slices';

export type AppStore = UserSlice & ThemeSlice & UISlice & CounterSlice;

export const useAppStore = create<AppStore>()(
  persist(
    (...args) => ({
      ...createUserSlice(...args),
      ...createThemeSlice(...args),
      ...createUISlice(...args),
      ...createCounterSlice(...args),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        counter: state.counter,
      }),
      skipHydration: true, // SSR対応
    }
  )
);
```

## アプリケーション固有Slice

### Shell App Store

```typescript
// packages/shell-app/src/store/slices/shellAppSlice.ts
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: Date;
}

export interface ShellAppSlice {
  dashboardFilter: string;
  dashboardData: any[];
  notifications: Notification[];
  setDashboardFilter: (filter: string) => void;
  setDashboardData: (data: any[]) => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
}

export const createShellAppSlice: StateCreator<
  ShellAppSlice,
  [],
  [],
  ShellAppSlice
> = (set) => ({
  dashboardFilter: 'all',
  dashboardData: [],
  notifications: [],
  
  setDashboardFilter: (filter) => 
    set(() => ({ dashboardFilter: filter })),
  
  setDashboardData: (data) => 
    set(() => ({ dashboardData: data })),
  
  addNotification: (notification) =>
    set((state) => ({
      notifications: [...state.notifications, notification]
    })),
  
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter(n => n.id !== id)
    })),
});
```

### Remote App Store

```typescript
// packages/remote-app/src/store/slices/remoteAppSlice.ts
export interface RemoteAppSlice {
  featureFlags: Record<string, boolean>;
  selectedFeature: string | null;
  apiEndpoint: string;
  dataCache: Map<string, any>;
  setFeatureFlag: (flag: string, enabled: boolean) => void;
  selectFeature: (feature: string | null) => void;
  setApiEndpoint: (endpoint: string) => void;
  setCacheData: (key: string, data: any) => void;
  clearCache: () => void;
}

export const createRemoteAppSlice: StateCreator<
  RemoteAppSlice,
  [],
  [],
  RemoteAppSlice
> = (set) => ({
  featureFlags: {
    newUI: true,
    betaFeatures: false,
    advancedMode: false,
  },
  selectedFeature: null,
  apiEndpoint: 'https://api.example.com',
  dataCache: new Map(),
  
  setFeatureFlag: (flag, enabled) =>
    set((state) => ({
      featureFlags: { ...state.featureFlags, [flag]: enabled },
    })),
  
  selectFeature: (feature) => 
    set(() => ({ selectedFeature: feature })),
  
  setApiEndpoint: (endpoint) => 
    set(() => ({ apiEndpoint: endpoint })),
  
  setCacheData: (key, data) =>
    set((state) => {
      const newCache = new Map(state.dataCache);
      newCache.set(key, data);
      return { dataCache: newCache };
    }),
  
  clearCache: () =>
    set(() => ({ dataCache: new Map() })),
});
```

## 実装例

### コンポーネントでの使用

```tsx
import React from 'react';
import { useAppStore } from '@monorepo/shared';
import { useShellStore } from '../store/useShellStore';

export const DashboardExample: React.FC = () => {
  // グローバル状態
  const { user, theme } = useAppStore();
  
  // アプリ固有状態
  const { 
    dashboardFilter, 
    setDashboardFilter,
    notifications,
    addNotification,
    removeNotification 
  } = useShellStore();
  
  // コンポーネント状態
  const [isLoading, setIsLoading] = React.useState(false);
  
  const handleAddNotification = () => {
    const notification = {
      id: Date.now().toString(),
      type: 'info' as const,
      message: `新しい通知 - ${new Date().toLocaleTimeString()}`,
      timestamp: new Date(),
    };
    addNotification(notification);
  };
  
  return (
    <div className="dashboard-example">
      {/* グローバル状態の表示 */}
      <div className="user-info">
        <p>ユーザー: {user?.name || 'ゲスト'}</p>
        <p>テーマ: {theme}</p>
      </div>
      
      {/* アプリ固有状態の操作 */}
      <div className="dashboard-controls">
        <select 
          value={dashboardFilter} 
          onChange={(e) => setDashboardFilter(e.target.value)}
        >
          <option value="all">すべて</option>
          <option value="active">アクティブ</option>
          <option value="inactive">非アクティブ</option>
        </select>
        
        <button onClick={handleAddNotification}>
          通知を追加
        </button>
      </div>
      
      {/* 通知リスト */}
      <div className="notifications">
        <h3>通知 ({notifications.length})</h3>
        {notifications.map((notification) => (
          <div key={notification.id} className={`notification ${notification.type}`}>
            <span>{notification.message}</span>
            <button onClick={() => removeNotification(notification.id)}>
              削除
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
```

## ベストプラクティス

### 1. Slice設計の原則

- **単一責任**: 各sliceは1つの機能ドメインに焦点を当てる
- **独立性**: sliceは他のsliceに依存しない
- **純粋性**: sliceのアクションは純粋関数として実装

### 2. 型安全性の確保

```typescript
// StateCreatorの完全な型定義を使用
export const createSlice: StateCreator<
  SliceInterface,  // Slice型
  [],              // ミドルウェア
  [],              // デバイス
  SliceInterface   // 出力型
> = (set) => ({
  // 実装
});
```

### 3. パフォーマンス最適化

```typescript
// 選択的な購読
const theme = useAppStore((state) => state.theme);
const setTheme = useAppStore((state) => state.setTheme);

// 不要な再レンダリングを防ぐ
const { user } = useAppStore(
  (state) => ({ user: state.user }),
  shallow // 浅い比較を使用
);
```

### 4. テスト戦略

```typescript
// sliceのテスト例
describe('UserSlice', () => {
  it('should set user and update authentication status', () => {
    const { result } = renderHook(() => useAppStore());
    
    act(() => {
      result.current.setUser({ id: '1', name: 'Test User' });
    });
    
    expect(result.current.user).toEqual({ id: '1', name: 'Test User' });
    expect(result.current.isAuthenticated).toBe(true);
  });
});
```

### 5. 移行ガイドライン

既存のストアからsliceパターンへの移行：

1. 既存の状態を機能ドメインごとに分割
2. 各ドメインに対応するsliceを作成
3. sliceを統合して新しいストアを構築
4. コンポーネントの import を更新
5. テストを実行して動作確認

## まとめ

Sliceパターンにより、以下を実現：

- ✅ モジュラーで拡張性の高い状態管理
- ✅ 明確な責任分離
- ✅ 優れた型安全性
- ✅ テストしやすいコード
- ✅ チーム開発での並行作業が容易

これにより、マイクロフロントエンドアーキテクチャにおいて、各チームが独立して開発を進めながら、必要に応じて状態を共有できる柔軟な構造を実現しています。