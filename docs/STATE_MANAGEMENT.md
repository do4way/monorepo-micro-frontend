# グローバル状態管理

## 目次
- [概要](#概要)
- [Zustandストアの設計](#zustandストアの設計)
- [Sliceパターンの実装](#sliceパターンの実装)
- [グローバル状態とローカル状態の分離](#グローバル状態とローカル状態の分離)
- [状態の永続化](#状態の永続化)
- [SSR対応](#ssr対応)
- [ベストプラクティス](#ベストプラクティス)
- [トラブルシューティング](#トラブルシューティング)

## 概要

本プロジェクトでは、Zustandを使用してマイクロフロントエンド間で状態を共有します。シンプルで直感的なAPIにより、開発者の生産性を最大化しています。

### 主な特徴
- 軽量（約2.5KB）
- TypeScript完全対応
- React Hooksベース
- localStorage永続化
- SSR対応

## Zustandストアの設計

本プロジェクトでは、Zustandのsliceパターンを採用し、モジュラーで拡張性の高い状態管理を実現しています。

### アーキテクチャ概要

```
┌─────────────────────────────────────────────────────────┐
│                    Global Store (Shared)                 │
│  ┌────────────┬────────────┬───────────┬─────────────┐  │
│  │ UserSlice  │ThemeSlice  │ UISlice   │CounterSlice │  │
│  │            │            │           │             │  │
│  │ • user     │ • theme    │ • sidebar │ • counter   │  │
│  │ • auth     │ • toggle   │ • toggle  │ • inc/dec   │  │
│  └────────────┴────────────┴───────────┴─────────────┘  │
│                    ↓ Persist to localStorage            │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────┐  ┌─────────────────────────┐
│   Shell App Store       │  │   Remote App Store      │
│  ┌──────────────────┐   │  │  ┌──────────────────┐   │
│  │ ShellAppSlice    │   │  │  │ RemoteAppSlice   │   │
│  │                  │   │  │  │                  │   │
│  │ • dashboard      │   │  │  │ • featureFlags   │   │
│  │ • notifications  │   │  │  │ • apiEndpoint    │   │
│  └──────────────────┘   │  │  │ • dataCache      │   │
│    (No persistence)     │  │  └──────────────────┘   │
└─────────────────────────┘  └─────────────────────────┘
```

## Sliceパターンの実装

### Sliceの構造

各sliceは独立したモジュールとして実装され、特定のドメインの状態とアクションを管理します。

#### UserSlice - ユーザー認証管理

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

#### ThemeSlice - テーマ管理

```typescript
// packages/shared/src/store/slices/themeSlice.ts
export interface ThemeSlice {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const createThemeSlice: StateCreator<
  ThemeSlice,
  [],
  [],
  ThemeSlice
> = (set) => ({
  theme: 'light',
  
  setTheme: (theme) => {
    // Cookie同期とDOM更新
    if (isClient) {
      Cookies.set('theme', theme, { expires: 365, sameSite: 'lax' });
      document.documentElement.setAttribute('data-theme', theme);
    }
    set(() => ({ theme }));
  },
  
  toggleTheme: () => 
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      // Cookie同期とDOM更新
      if (isClient) {
        Cookies.set('theme', newTheme, { expires: 365, sameSite: 'lax' });
        document.documentElement.setAttribute('data-theme', newTheme);
      }
      return { theme: newTheme };
    }),
});
```

### Sliceの統合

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

// 全てのsliceを結合した型
export type AppStore = UserSlice & ThemeSlice & UISlice & CounterSlice;

// グローバルストアの作成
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
      skipHydration: true,
    }
  )
);
```

## グローバル状態とローカル状態の分離

### アプリケーション固有のStore

各マイクロアプリは、独自のローカル状態を管理するための専用ストアを持ちます。

#### Shell App Store

```typescript
// packages/shell-app/src/store/slices/shellAppSlice.ts
export interface ShellAppSlice {
  // Shell App固有の状態
  dashboardFilter: string;
  dashboardData: any[];
  notifications: Notification[];
  setDashboardFilter: (filter: string) => void;
  setDashboardData: (data: any[]) => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
}

// packages/shell-app/src/store/useShellStore.ts
import { create } from 'zustand';
import { createShellAppSlice, ShellAppSlice } from './slices/shellAppSlice';

// 永続化なしのローカルストア
export const useShellStore = create<ShellAppSlice>()((...args) => ({
  ...createShellAppSlice(...args),
}));
```

#### Remote App Store

```typescript
// packages/remote-app/src/store/slices/remoteAppSlice.ts
export interface RemoteAppSlice {
  // Remote App固有の状態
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

// packages/remote-app/src/store/useRemoteStore.ts
import { create } from 'zustand';
import { createRemoteAppSlice, RemoteAppSlice } from './slices/remoteAppSlice';

export const useRemoteStore = create<RemoteAppSlice>()((...args) => ({
  ...createRemoteAppSlice(...args),
}));
```

### 使用例

#### グローバル状態とローカル状態の組み合わせ

```tsx
import React from 'react';
import { useAppStore } from '@monorepo/shared';
import { useShellStore } from '../store/useShellStore';

function DashboardComponent() {
  // グローバル状態（全アプリ共有）
  const { user, theme, setTheme } = useAppStore();
  
  // ローカル状態（Shell App専用）
  const { 
    dashboardFilter, 
    setDashboardFilter,
    notifications,
    addNotification 
  } = useShellStore();
  
  // コンポーネント固有の状態
  const [isLoading, setIsLoading] = React.useState(false);
  
  return (
    <div>
      {/* グローバル状態の使用 */}
      <p>Welcome, {user?.name}!</p>
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
      
      {/* ローカル状態の使用 */}
      <select 
        value={dashboardFilter} 
        onChange={(e) => setDashboardFilter(e.target.value)}
      >
        <option value="all">All</option>
        <option value="active">Active</option>
      </select>
      
      {/* 通知システム */}
      {notifications.map(notification => (
        <div key={notification.id}>{notification.message}</div>
      ))}
    </div>
  );
}
```

### 状態管理の判断基準

| 状態の種類 | 保存場所 | 永続化 | 例 |
|----------|---------|--------|----|
| グローバル状態 | useAppStore (Shared) | ✅ | ユーザー情報、テーマ、言語設定 |
| アプリ固有状態 | useShellStore/useRemoteStore | ❌ | フィルター、キャッシュ、一時的な選択 |
| コンポーネント状態 | useState/useReducer | ❌ | フォーム入力、モーダル開閉、ローディング |

## 状態の永続化

### localStorage永続化の仕組み

1. **自動保存**: 状態が変更されるたびに自動的にlocalStorageに保存
2. **自動復元**: アプリケーション起動時に自動的に復元
3. **選択的永続化**: 必要な状態のみを永続化

```typescript
// 永続化する状態を選択
partialize: (state) => ({
  user: state.user,
  theme: state.theme,
  sidebarOpen: state.sidebarOpen,
  counter: state.counter,
}),
```

### クライアントサイドでの再ハイドレーション

```typescript
// Shell App
useEffect(() => {
  useAppStore.persist.rehydrate();
}, []);

// Remote App
useEffect(() => {
  useAppStore.persist.rehydrate();
}, []);
```

## SSR対応

### テーマ管理のSSR対応

1. **Cookie同期**: テーマ情報をCookieに保存
2. **サーバーサイド読み取り**: Next.jsでCookieから初期テーマを読み取り
3. **フリッカー防止**: インラインスクリプトで即座にテーマ適用

```typescript
// テーマ設定時にCookieも更新
setTheme: (theme) => {
  if (isClient) {
    Cookies.set('theme', theme, { expires: 365, sameSite: 'lax' });
    document.documentElement.setAttribute('data-theme', theme);
  }
  set(() => ({ theme }));
},
```

```tsx
// layout.tsx - サーバーサイドでCookie読み取り
export default async function RootLayout() {
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get('theme');
  const theme = themeCookie?.value === 'dark' ? 'dark' : 'light';
  
  return (
    <html lang="ja" data-theme={theme}>
      {/* ... */}
    </html>
  );
}
```

## ベストプラクティス

### 1. 状態の設計

```typescript
// ❌ 悪い例: ネストが深い
interface BadState {
  ui: {
    theme: {
      mode: 'light' | 'dark';
      preferences: {
        animations: boolean;
      };
    };
  };
}

// ✅ 良い例: フラットな構造
interface GoodState {
  theme: 'light' | 'dark';
  animationsEnabled: boolean;
}
```

### 2. アクションの命名

```typescript
// ❌ 悪い例: 曖昧な名前
updateState: (data: any) => void;

// ✅ 良い例: 具体的で予測可能
setUser: (user: User | null) => void;
incrementCounter: () => void;
```

### 3. 選択的な状態購読

```typescript
// ❌ 悪い例: 全状態を購読
const store = useAppStore();

// ✅ 良い例: 必要な部分のみ購読
const theme = useAppStore((state) => state.theme);
const setTheme = useAppStore((state) => state.setTheme);
```

### 4. 派生状態の扱い

```typescript
// ❌ 悪い例: 派生状態を保存
interface BadState {
  firstName: string;
  lastName: string;
  fullName: string; // 派生状態
}

// ✅ 良い例: 計算で求める
const fullName = `${firstName} ${lastName}`;
```

## トラブルシューティング

### 状態が更新されない

**原因**: 不変性が保たれていない
```typescript
// ❌ 悪い例
set((state) => {
  state.counter += 1; // 直接変更
  return state;
});

// ✅ 良い例
set((state) => ({ counter: state.counter + 1 }));
```

### SSRでのハイドレーションエラー

**原因**: サーバーとクライアントの初期状態の不一致
**解決策**: 
1. skipHydrationオプションを使用
2. クライアントサイドで明示的にrehydrate

### localStorage容量制限

**制限**: 5-10MB（ブラウザによる）
**対策**:
1. 必要最小限のデータのみ永続化
2. 古いデータの定期的なクリーンアップ
3. 大きなデータはIndexedDBを検討

### パフォーマンスの問題

**原因**: 頻繁な状態更新
**解決策**:
1. デバウンス/スロットリングの実装
2. React.memoによる再レンダリング最適化
3. 選択的な状態購読

## まとめ

Zustandによるシンプルな状態管理により、以下を実現：
- 予測可能な状態管理
- 優れた開発体験
- 高いパフォーマンス
- 保守性の高いコードベース

Sliceパターンの採用により、モジュラーで拡張性の高い状態管理を実現しました。各タブは独立して動作し、localStorageからの初期読み込みのみを行うシンプルな設計により、安定性と保守性を両立しています。