import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { 
  createUserSlice, UserSlice,
  createThemeSlice, ThemeSlice,
  createUISlice, UISlice,
  createCounterSlice, CounterSlice
} from './slices';

// Global store type combining all slices
export type AppStore = UserSlice & ThemeSlice & UISlice & CounterSlice;

// Check if we're on the client side
const isClient = typeof window !== 'undefined';

// Create the global store with all slices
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
      storage: isClient 
        ? createJSONStorage(() => localStorage)
        : createJSONStorage(() => ({
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          })),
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