import { create } from 'zustand';
import { createShellAppSlice, ShellAppSlice } from './slices/shellAppSlice';

// Shell App specific store (no persistence)
export const useShellStore = create<ShellAppSlice>()((...args) => ({
  ...createShellAppSlice(...args),
}));