import { StateCreator } from 'zustand';
import Cookies from 'js-cookie';

export interface ThemeSlice {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

// Check if we're on the client side
const isClient = typeof window !== 'undefined';

export const createThemeSlice: StateCreator<
  ThemeSlice,
  [],
  [],
  ThemeSlice
> = (set) => ({
  theme: 'light',
  
  setTheme: (theme) => {
    // Set cookie for SSR
    if (isClient) {
      Cookies.set('theme', theme, { expires: 365, sameSite: 'lax' });
      // Apply theme to html element immediately
      document.documentElement.setAttribute('data-theme', theme);
    }
    set(() => ({ theme }));
  },
  
  toggleTheme: () => 
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      // Set cookie for SSR
      if (isClient) {
        Cookies.set('theme', newTheme, { expires: 365, sameSite: 'lax' });
        // Apply theme to html element immediately
        document.documentElement.setAttribute('data-theme', newTheme);
      }
      return { theme: newTheme };
    }),
});