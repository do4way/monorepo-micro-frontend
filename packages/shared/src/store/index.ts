export { useAppStore } from './useAppStore';
export type { AppStore } from './useAppStore';

// Export slice types for app-specific stores
export type { 
  UserSlice, 
  ThemeSlice, 
  UISlice, 
  CounterSlice 
} from './slices';