'use client';

import React from 'react';
import { useAppStore } from '@monorepo/shared';
import { useShellStore } from '../store/useShellStore';

export const DashboardExample: React.FC = () => {
  // Global state from shared store
  const { user, theme } = useAppStore();
  
  // Local state from Shell App store
  const { 
    dashboardFilter, 
    setDashboardFilter,
    notifications,
    addNotification,
    removeNotification 
  } = useShellStore();
  
  // Component-specific state
  const [isLoading, setIsLoading] = React.useState(false);
  
  const handleAddNotification = () => {
    const notification = {
      id: Date.now().toString(),
      type: 'info' as const,
      message: `New notification at ${new Date().toLocaleTimeString()}`,
      timestamp: new Date(),
    };
    addNotification(notification);
  };
  
  return (
    <div className="dashboard-example">
      <h2>Dashboard Example</h2>
      
      {/* Using global state */}
      <div className="user-info">
        <p>Current User: {user?.name || 'Guest'}</p>
        <p>Theme: {theme}</p>
      </div>
      
      {/* Using local Shell App state */}
      <div className="dashboard-controls">
        <label>
          Filter:
          <select 
            value={dashboardFilter} 
            onChange={(e) => setDashboardFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        
        <button onClick={handleAddNotification}>
          Add Notification
        </button>
      </div>
      
      {/* Display notifications */}
      <div className="notifications">
        <h3>Notifications ({notifications.length})</h3>
        {notifications.map((notification) => (
          <div key={notification.id} className={`notification ${notification.type}`}>
            <span>{notification.message}</span>
            <button onClick={() => removeNotification(notification.id)}>
              Dismiss
            </button>
          </div>
        ))}
      </div>
      
      {/* Component-specific state */}
      {isLoading && <div>Loading...</div>}
    </div>
  );
};