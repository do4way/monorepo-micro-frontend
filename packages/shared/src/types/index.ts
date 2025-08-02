export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  counter: number;
}

export interface AppActions {
  setUser: (user: User | null) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
  incrementCounter: () => void;
  decrementCounter: () => void;
  resetCounter: () => void;
}