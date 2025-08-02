import { StateCreator } from 'zustand';

export interface ShellAppSlice {
  // Shell App specific state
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
    set(() => ({ 
      dashboardFilter: filter 
    })),
  
  setDashboardData: (data) => 
    set(() => ({ 
      dashboardData: data 
    })),
  
  addNotification: (notification) =>
    set((state) => ({
      notifications: [...state.notifications, notification]
    })),
  
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter(n => n.id !== id)
    })),
});