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

export default function GoogleAuthCode({ onAuthCode }) {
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

  return (
    <Button
      className='w-full'
      onClick={handleLoginGoogle}
      label='Login with Google'
    >
    </Button>
  );
}