import { create } from 'zustand';
import { createRemoteAppSlice, RemoteAppSlice } from './slices/remoteAppSlice';

// Remote App specific store (no persistence)
export const useRemoteStore = create<RemoteAppSlice>()((...args) => ({
  ...createRemoteAppSlice(...args),
}));