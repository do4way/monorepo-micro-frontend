import { StateCreator } from 'zustand';

export interface CounterSlice {
  counter: number;
  incrementCounter: () => void;
  decrementCounter: () => void;
  resetCounter: () => void;
}

export const createCounterSlice: StateCreator<
  CounterSlice,
  [],
  [],
  CounterSlice
> = (set) => ({
  counter: 0,
  
  incrementCounter: () => 
    set((state) => ({ 
      counter: state.counter + 1 
    })),
  
  decrementCounter: () => 
    set((state) => ({ 
      counter: state.counter - 1 
    })),
  
  resetCounter: () => 
    set(() => ({ 
      counter: 0 
    })),
});