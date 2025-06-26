import React from 'react';
import { Button } from 'primereact/button';

const GOOGLE_CLIENT_ID = window.env.OAUTH_GOOGLE_CLIENT_ID; // Replace with your client ID
const REDIRECT_URI = window.location.origin + "/google-callback"; // Must match one in Google Cloud Console

function getGoogleAuthUrl() {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export default function GoogleAuthCode({ onAuthCode, render }) {
  const handleLoginGoogle = () => {
    const width = 500, height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2.5;
    const authUrl = getGoogleAuthUrl();

    // Open popup
    const popup = window.open(
      authUrl,
      'google_oauth',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    // Listen for message from popup
    const handleMessage = (event) => {
      if (
        event.origin === window.location.origin &&
        event.data.type === 'google_auth_code'
      ) {
        onAuthCode?.(event.data.code);
        window.removeEventListener('message', handleMessage);
        popup?.close();
      }
    };

    window.addEventListener('message', handleMessage);
  };

  // Nếu có prop render thì dùng để custom button ngoài, còn không thì dùng mặc định
  if (render) {
    return render({
      onClick: handleLoginGoogle,
      disabled: false
    });
  }

  return (
    <button
      type="button"
      onClick={handleLoginGoogle}
      className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-2 rounded-lg shadow-sm transition-all duration-200"
    >
      <svg className="h-5 w-5" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M24 9.5c3.54 0 6.7 1.22 9.19 3.23l6.87-6.87C35.64 2.7 30.13 0 24 0 14.82 0 6.88 5.8 2.69 14.09l8.01 6.22C12.6 13.99 17.85 9.5 24 9.5z"/><path fill="#34A853" d="M46.1 24.55c0-1.64-.15-3.22-.42-4.74H24v9.01h12.42c-.54 2.9-2.18 5.36-4.65 7.01l7.19 5.6C43.98 37.13 46.1 31.3 46.1 24.55z"/><path fill="#FBBC05" d="M10.7 28.31c-1.13-3.36-1.13-6.96 0-10.32l-8.01-6.22C.99 15.1 0 19.41 0 24c0 4.59.99 8.9 2.69 12.23l8.01-6.22z"/><path fill="#EA4335" d="M24 48c6.13 0 11.64-2.02 15.87-5.5l-7.19-5.6c-2.01 1.35-4.59 2.15-8.68 2.15-6.15 0-11.4-4.49-13.3-10.59l-8.01 6.22C6.88 42.2 14.82 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></g></svg>
      Login with Google
    </button>
  );
}