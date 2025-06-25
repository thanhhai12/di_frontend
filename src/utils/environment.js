export const initializeEnv = () => {
  if (typeof window === 'undefined') return;

  window.env = {
    API_URL: import.meta.env.VITE_API_URL,
    OAUTH_GOOGLE_CLIENT_ID: import.meta.env.VITE_OAUTH_GOOGLE_CLIENT_ID || '',
    GA4_TRACKING_ID: import.meta.env.VITE_GA4_TRACKING_ID || '',
    ENVIRONMENT: import.meta.env.VITE_ENVIRONMENT,
    // Add other env vars here
  };
  
  return window.env;
};