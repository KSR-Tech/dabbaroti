import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const AppleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
  </svg>
);

const ENV_HINTS = {
  google: 'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET',
  apple: 'APPLE_CLIENT_ID, APPLE_TEAM_ID, APPLE_KEY_ID, and APPLE_PRIVATE_KEY',
  facebook: 'FACEBOOK_APP_ID and FACEBOOK_APP_SECRET',
};

export default function SocialAuthSection({ mode = 'login', redirectTo = '/dashboard', onError }) {
  const [providers, setProviders] = useState(null);
  const [activeProvider, setActiveProvider] = useState('');
  const [configNotice, setConfigNotice] = useState('');
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    api.getOAuthProviders()
      .then((res) => {
        if (mounted && res?.providers) {
          setProviders(res.providers);
        }
      })
      .catch(() => {
        // Keep null so backend handles fallback cleanly if clicked
      });
    return () => {
      mounted = false;
    };
  }, []);

  const actionPrefix = mode === 'register' ? 'Sign up with' : 'Continue with';

  const handleSocialClick = (provider) => {
    setConfigNotice('');
    if (onError) onError('');

    if (providers && providers[provider] === false) {
      const label = provider.charAt(0).toUpperCase() + provider.slice(1);
      const msg = `${label} OAuth is not configured yet. Add ${ENV_HINTS[provider]} in server/.env (see SOCIAL_AUTH_SETUP.md).`;
      setConfigNotice(msg);
      toast.info(`${label} OAuth credentials are not configured yet.`);
      return;
    }

    setActiveProvider(provider);
    window.location.href = api.getOAuthUrl(provider, mode, redirectTo);
  };

  return (
    <div className="social-auth-section">
      {/* OR Separator */}
      <div className="auth-divider my-4" role="separator" aria-label="or">
        <span>OR</span>
      </div>

      {configNotice && (
        <div className="alert alert-warning py-2 px-3 small rounded-3 mb-3" role="alert">
          {configNotice}
        </div>
      )}

      <div className="d-flex flex-column gap-2">
        {/* Google */}
        <button
          type="button"
          onClick={() => handleSocialClick('google')}
          disabled={Boolean(activeProvider)}
          className="btn social-btn social-btn-google w-100 d-flex align-items-center justify-content-center gap-2"
          aria-label={`${actionPrefix} Google`}
        >
          <GoogleIcon />
          <span>{activeProvider === 'google' ? 'Redirecting to Google...' : `${actionPrefix} Google`}</span>
        </button>

        {/* Apple */}
        <button
          type="button"
          onClick={() => handleSocialClick('apple')}
          disabled={Boolean(activeProvider)}
          className="btn social-btn social-btn-apple w-100 d-flex align-items-center justify-content-center gap-2"
          aria-label={`${actionPrefix} Apple`}
        >
          <AppleIcon />
          <span>{activeProvider === 'apple' ? 'Redirecting to Apple...' : `${actionPrefix} Apple`}</span>
        </button>

      
      </div>
    </div>
  );
}
