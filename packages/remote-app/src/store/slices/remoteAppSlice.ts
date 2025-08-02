import { StateCreator } from 'zustand';

export interface RemoteAppSlice {
  // Remote App specific state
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
    set(() => ({ 
      selectedFeature: feature 
    })),
  
  setApiEndpoint: (endpoint) => 
    set(() => ({ 
      apiEndpoint: endpoint 
    })),
  
  setCacheData: (key, data) =>
    set((state) => {
      const newCache = new Map(state.dataCache);
      newCache.set(key, data);
      return { dataCache: newCache };
    }),
  
  clearCache: () =>
    set(() => ({ 
      dataCache: new Map() 
    })),
});