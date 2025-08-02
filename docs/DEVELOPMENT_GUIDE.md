# 開発ガイドライン

## 目次
- [セットアップ](#セットアップ)
- [開発フロー](#開発フロー)
- [制約条件](#制約条件)
- [新しいマイクロアプリの追加](#新しいマイクロアプリの追加)
- [デプロイメント](#デプロイメント)
- [コーディング規約](#コーディング規約)
- [トラブルシューティング](#トラブルシューティング)

## セットアップ

### 前提条件
- Node.js 20.0.0以上
- npm 10.0.0以上

### 初期セットアップ

```bash
# リポジトリのクローン
git clone <repository-url>
cd monorepo-micro-apps

# 依存関係のインストール
npm install

# 全アプリケーションの起動
npm run dev
```

### 個別起動

```bash
# Shell Appのみ
cd packages/shell-app
npm run dev

# Remote Appのみ
cd packages/remote-app
npm run dev

# 共有パッケージのビルド（watch mode）
cd packages/shared
npm run dev
```

## 開発フロー

### 1. 機能開発の流れ

```mermaid
graph LR
    A[要件定義] --> B[共有コンポーネント確認]
    B --> C{既存で対応可能?}
    C -->|Yes| D[既存コンポーネント使用]
    C -->|No| E[新規コンポーネント作成]
    E --> F[Sharedパッケージに追加]
    D --> G[機能実装]
    F --> G
    G --> H[テスト]
    H --> I[レビュー]
```

### 2. ブランチ戦略

```bash
main
├── develop
│   ├── feature/shell-app-xxx
│   ├── feature/remote-app-yyy
│   └── feature/shared-zzz
└── release/v1.0.0
```

### 3. コミットメッセージ規約

```bash
# 形式
<type>(<scope>): <subject>

# 例
feat(shell-app): ユーザー認証機能を追加
fix(remote-app): カウンターの同期バグを修正
docs(shared): コンポーネントのドキュメントを更新
```

**Type一覧**:
- `feat`: 新機能
- `fix`: バグ修正
- `docs`: ドキュメント
- `style`: フォーマット変更
- `refactor`: リファクタリング
- `test`: テスト
- `chore`: ビルドプロセスや補助ツール

## 制約条件

### 1. 共有コンポーネントの制約

**必須要件**:
- TypeScriptで記述
- 共通のデザインシステムに準拠
- アクセシビリティ対応（WCAG 2.1 AA）

**禁止事項**:
- アプリケーション固有のビジネスロジック
- 外部APIへの直接アクセス
- グローバルスタイルの定義

### 2. 状態管理の制約

Zustandのsliceパターンを使用して、グローバル状態とローカル状態を統合的に管理します。

#### Sliceパターンの実装

**1. グローバル状態のSlice定義**

```typescript
// packages/shared/src/store/slices/userSlice.ts
import { StateCreator } from 'zustand';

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
    if (typeof window !== 'undefined') {
      Cookies.set('theme', theme, { expires: 365, sameSite: 'lax' });
      document.documentElement.setAttribute('data-theme', theme);
    }
    set(() => ({ theme }));
  },
  toggleTheme: () => 
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        Cookies.set('theme', newTheme, { expires: 365, sameSite: 'lax' });
        document.documentElement.setAttribute('data-theme', newTheme);
      }
      return { theme: newTheme };
    }),
});

// packages/shared/src/store/slices/uiSlice.ts
export interface UISlice {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const createUISlice: StateCreator<
  UISlice,
  [],
  [],
  UISlice
> = (set) => ({
  sidebarOpen: true,
  toggleSidebar: () => 
    set((state) => ({ 
      sidebarOpen: !state.sidebarOpen 
    })),
  setSidebarOpen: (open) => 
    set(() => ({ 
      sidebarOpen: open 
    })),
});
```

**2. アプリケーション固有のSlice**

```typescript
// packages/shell-app/src/store/slices/shellAppSlice.ts
import { StateCreator } from 'zustand';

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

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: Date;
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

**3. 統合ストアの作成**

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

// グローバル状態の型定義
export type AppStore = UserSlice & ThemeSlice & UISlice & CounterSlice;

// グローバルストア（永続化あり）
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

// アプリケーション固有のストア（永続化なし）
// packages/shell-app/src/store/useShellStore.ts
import { create } from 'zustand';
import { createShellAppSlice, ShellAppSlice } from './slices/shellAppSlice';

export const useShellStore = create<ShellAppSlice>()((...args) => ({
  ...createShellAppSlice(...args),
}));
```

#### 使用例

**グローバル状態の使用**

```tsx
// どのアプリケーションからでもアクセス可能
import { useAppStore } from '@monorepo/shared';

function Header() {
  const { user, theme, setTheme } = useAppStore();
  
  return (
    <header>
      <span>Welcome, {user?.name}</span>
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
    </header>
  );
}
```

**ローカル状態の使用**

```tsx
// Shell App内でのみ使用
import { useShellStore } from '../store/useShellStore';

function Dashboard() {
  const { dashboardFilter, setDashboardFilter } = useShellStore();
  
  return (
    <div>
      <select 
        value={dashboardFilter} 
        onChange={(e) => setDashboardFilter(e.target.value)}
      >
        <option value="all">All</option>
        <option value="active">Active</option>
      </select>
    </div>
  );
}
```

**複合的な使用例**

```tsx
// グローバル状態とローカル状態の組み合わせ
function FeatureComponent() {
  // グローバル状態
  const { user, theme } = useAppStore();
  
  // ローカル状態（一時的なUI状態）
  const [isExpanded, setIsExpanded] = useState(false);
  
  // アプリケーション固有の永続化されない状態
  const { selectedFeature, selectFeature } = useRemoteStore();
  
  return (
    <div className={`feature ${theme}`}>
      <h2>{user?.name}'s Features</h2>
      <button onClick={() => setIsExpanded(!isExpanded)}>
        {isExpanded ? 'Collapse' : 'Expand'}
      </button>
      {isExpanded && (
        <FeatureList 
          selected={selectedFeature}
          onSelect={selectFeature}
        />
      )}
    </div>
  );
}
```

#### 状態管理の判断基準

**グローバル状態にすべきもの**:
- 複数のアプリケーションで共有される情報
- ページリロード後も保持すべき情報
- ユーザー設定やセッション情報

**アプリケーション固有のストアにすべきもの**:
- 特定のアプリケーションでのみ使用される状態
- 他のアプリケーションに影響しない情報
- 永続化が不要な実行時の状態

**React標準の状態（useState/useReducer）にすべきもの**:
- コンポーネント内で完結する一時的な状態
- フォームの入力値
- UIのトグル状態（モーダル、ドロップダウンなど）

### 3. スタイリングの制約

**CSS変数の使用**:
```css
/* 必須: CSS変数を使用 */
.component {
  color: var(--text-primary);
  background: var(--card-bg);
}

/* 禁止: ハードコードされた色 */
.component {
  color: #000000;
  background: #ffffff;
}
```

**命名規則**:
- BEM記法を推奨
- グローバルクラス名は禁止
- CSS Modulesまたはscoped CSS

### 4. ルーティングの制約

**Shell App（Next.js）**:
- App Routerを使用
- 動的ルートは`[param]`形式

**Remote App（Vite）**:
- ベースパスは`/app1/`
- React Router v6を使用
- 相対パスで記述

## 新しいマイクロアプリの追加

### 1. 新規パッケージの作成

```bash
# packages/ディレクトリに移動
cd packages

# 新しいアプリケーションのディレクトリを作成
mkdir new-app
cd new-app

# package.jsonの作成
npm init -y
```

### 2. package.jsonの設定

```json
{
  "name": "@monorepo/new-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@monorepo/shared": "*",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.3.3",
    "vite": "^5.0.0"
  }
}
```

### 3. Vite設定

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/app2/', // 新しいベースパス
  server: {
    port: 5174, // 異なるポート
  },
});
```

### 4. Shell Appへの統合

```javascript
// packages/shell-app/next.config.mjs
async rewrites() {
  return [
    // 既存のrewrite
    {
      source: '/app1/:path*',
      destination: 'http://localhost:5173/app1/:path*',
    },
    // 新しいアプリケーションのrewrite
    {
      source: '/app2/:path*',
      destination: 'http://localhost:5174/app2/:path*',
    },
  ];
}
```

### 5. ナビゲーションの追加

```typescript
// packages/shared/src/components/Layout.tsx
const navLinks = [
  { href: '/', label: '🏠 Shell App', app: 'shell' },
  { href: '/app1/', label: '⚡ Remote App', app: 'remote' },
  { href: '/app2/', label: '🚀 New App', app: 'new' }, // 追加
];
```

## デプロイメント

### ビルドプロセス

```bash
# 全アプリケーションのビルド
npm run build

# 個別ビルド
cd packages/shell-app && npm run build
cd packages/remote-app && npm run build
```

### デプロイメント戦略

#### Option 1: 統合デプロイメント
- Shell AppとRemote Appを同じサーバーにデプロイ
- nginxでリバースプロキシ設定

```nginx
# nginx.conf
location / {
    proxy_pass http://localhost:3000;
}

location /app1/ {
    proxy_pass http://localhost:5173;
}
```

#### Option 2: 独立デプロイメント
- Shell App: Vercel/Netlify
- Remote App: 別のCDN/静的ホスティング
- プロダクションでもプロキシ設定を維持

### 環境変数

```bash
# .env.local (Shell App)
NEXT_PUBLIC_REMOTE_APP_URL=https://remote-app.example.com

# .env (Remote App)
VITE_API_URL=https://api.example.com
```

## コーディング規約

### TypeScript

```typescript
// インターフェースは大文字で開始
interface UserProfile {
  id: string;
  name: string;
}

// 型エイリアスは用途に応じて
type Theme = 'light' | 'dark';

// constアサーションの活用
const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
} as const;
```

### React

```tsx
// 関数コンポーネントを使用
export const Component: React.FC<Props> = ({ prop1, prop2 }) => {
  // Hooksは最上部に
  const [state, setState] = useState(0);
  const data = useAppStore((state) => state.data);
  
  // 早期リターン
  if (!data) return null;
  
  // メインのレンダリング
  return <div>{/* ... */}</div>;
};

// defaultPropsは使わない（TypeScriptのデフォルト引数を使用）
```

### CSS

```css
/* CSS変数を活用 */
:root {
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
}

/* レスポンシブデザイン */
.container {
  padding: var(--spacing-md);
}

@media (max-width: 768px) {
  .container {
    padding: var(--spacing-sm);
  }
}
```

## トラブルシューティング

### よくある問題

#### 1. ポートの競合
```bash
Error: Port 3000 is already in use
```
**解決策**:
```bash
# 使用中のプロセスを確認
lsof -ti:3000
# プロセスを終了
kill -9 <PID>
```

#### 2. 共有パッケージの変更が反映されない
**解決策**:
```bash
# 共有パッケージを再ビルド
cd packages/shared
npm run build

# または開発モードで起動
npm run dev
```

#### 3. TypeScriptエラー
```
Cannot find module '@monorepo/shared'
```
**解決策**:
```bash
# ルートディレクトリで
npm install
# TypeScriptのキャッシュをクリア
rm -rf node_modules/.cache
```

#### 4. Next.jsのプロキシが機能しない
**確認事項**:
- Remote Appが起動しているか
- ポート番号が正しいか
- ベースパスの設定が一致しているか

### デバッグ方法

#### ブラウザ開発ツール
1. Application → Local Storage で状態を確認
2. Network タブでAPIリクエストを確認
3. Console でエラーメッセージを確認

#### React Developer Tools
1. Components タブでコンポーネントツリーを確認
2. Profiler でパフォーマンスを分析

#### Zustand DevTools
```typescript
// 開発環境でのみ有効化
if (process.env.NODE_ENV === 'development') {
  import('zustand/middleware/devtools').then(({ devtools }) => {
    // DevToolsの設定
  });
}
```

## まとめ

このガイドラインに従うことで：
- 一貫性のあるコードベース
- 保守性の高いアーキテクチャ
- スムーズなチーム開発
- 品質の高いマイクロフロントエンド

を実現できます。不明な点があれば、チームメンバーに相談してください。