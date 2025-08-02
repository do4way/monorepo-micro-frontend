import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout, useAppStore } from '@monorepo/shared';
import Home from './pages/Home';
import Features from './pages/Features';
import { FeatureExample } from './components/FeatureExample';
import './App.css';

function App() {
  useEffect(() => {
    // Rehydrate the store on client side
    useAppStore.persist.rehydrate();
  }, []);

  return (
    <Layout currentApp="remote">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/test-slices" element={<FeatureExample />} />
      </Routes>
    </Layout>
  );
}

export default App;