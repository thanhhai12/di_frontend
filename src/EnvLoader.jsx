import { useEffect } from 'react';
import { initializeEnv } from './utils/environment';

const EnvLoader = ({ children }) => {
  useEffect(() => {
    // Verify env is loaded, reinitialize if missing
    if (!window.env) {
      console.warn('Environment not initialized, reinitializing...');
      initializeEnv();
    }
  }, []);

  if (!window.env) {
    return <div>Loading environment...</div>;
  }

  return children;
};

export default EnvLoader;