// GoogleAuthCallback.jsx
import { useEffect } from 'react';

export default function GoogleAuthCallback() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code && window.opener) {
      window.opener.postMessage(
        { type: 'google_auth_code', code },
        window.location.origin
      );
      window.close();
    }
  }, []);

  return <div>Authenticating with Google...</div>;
}