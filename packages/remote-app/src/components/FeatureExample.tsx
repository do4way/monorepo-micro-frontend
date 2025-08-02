import React from 'react';
import { useAppStore } from '@monorepo/shared';
import { useRemoteStore } from '../store/useRemoteStore';

export const FeatureExample: React.FC = () => {
  // Global state from shared store
  const { user, theme, counter, incrementCounter } = useAppStore();
  
  // Local state from Remote App store
  const { 
    featureFlags, 
    setFeatureFlag,
    selectedFeature,
    selectFeature,
    apiEndpoint,
    setApiEndpoint
  } = useRemoteStore();
  
  // Component-specific state
  const [isExpanded, setIsExpanded] = React.useState(false);
  
  const features = ['Feature A', 'Feature B', 'Feature C'];
  
  return (
    <div className="feature-example">
      <h2>Feature Example</h2>
      
      {/* Using global state */}
      <div className="global-state-section">
        <h3>Global State</h3>
        <p>User: {user?.name || 'Guest'}</p>
        <p>Theme: {theme}</p>
        <p>Counter: {counter}</p>
        <button onClick={incrementCounter}>Increment Global Counter</button>
      </div>
      
      {/* Using local Remote App state */}
      <div className="local-state-section">
        <h3>Feature Flags</h3>
        {Object.entries(featureFlags).map(([flag, enabled]) => (
          <label key={flag}>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setFeatureFlag(flag, e.target.checked)}
            />
            {flag}
          </label>
        ))}
      </div>
      
      <div className="api-config">
        <label>
          API Endpoint:
          <input
            type="text"
            value={apiEndpoint}
            onChange={(e) => setApiEndpoint(e.target.value)}
          />
        </label>
      </div>
      
      {/* Feature selection with component state */}
      <div className="feature-selection">
        <button onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? 'Hide' : 'Show'} Features
        </button>
        
        {isExpanded && (
          <div className="feature-list">
            {features.map((feature) => (
              <div 
                key={feature}
                className={`feature-item ${selectedFeature === feature ? 'selected' : ''}`}
                onClick={() => selectFeature(feature)}
              >
                {feature}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {selectedFeature && (
        <div className="selected-feature-info">
          <h4>Selected: {selectedFeature}</h4>
          <button onClick={() => selectFeature(null)}>Clear Selection</button>
        </div>
      )}
    </div>
  );
};