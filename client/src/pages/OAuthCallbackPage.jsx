import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeOAuthLogin } = useAuth();
  const [error, setError] = useState('');
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const code = searchParams.get('code');
    const redirect = searchParams.get('redirect') || '/dashboard';
    const oauthError = searchParams.get('oauth_error');

    if (oauthError) {
      setError(oauthError);
      return;
    }

    if (!code) {
      setError('Missing authentication code. Please try signing in again.');
      return;
    }

    const finalize = async () => {
      const res = await completeOAuthLogin(code);
      if (res.success) {
        const target = res.user?.role === 'admin' ? '/admin' : (redirect.startsWith('/') ? redirect : '/dashboard');
        navigate(target, { replace: true });
      } else {
        setError(res.message || 'Could not complete social sign-in.');
      }
    };

    finalize();
  }, [searchParams, completeOAuthLogin, navigate]);

  return (
    <div className="container py-5 d-flex align-items-center justify-content-center font-sans" style={{ minHeight: '70vh' }}>
      <div className="card dr-card p-4 p-md-5 shadow-lg text-center w-100" style={{ maxWidth: '420px' }}>
        <div className="logo-badge mb-3 mx-auto shadow" style={{ width: '64px', height: '64px', borderWidth: '3px' }}>
          <img src="/logo.jpg" alt="Dabba Roti Logo" />
        </div>
        {error ? (
          <>
            <h4 className="font-serif fw-bold text-roast mb-2">Sign-In Interrupted</h4>
            <p className="text-danger small mb-4">{error}</p>
            <div className="d-flex gap-2 justify-content-center">
              <Link to="/login" className="btn btn-terracotta rounded-3 px-4 py-2 small fw-bold">
                Back to Login
              </Link>
              <Link to="/register" className="btn btn-outline-roast rounded-3 px-4 py-2 small fw-bold">
                Register
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="spinner-border text-terracotta mx-auto mb-3" role="status">
              <span className="visually-hidden">Completing sign-in...</span>
            </div>
            <h4 className="font-serif fw-bold text-roast mb-1">Completing Sign-In</h4>
            <p className="text-muted small mb-0">Securing your Dabba Roti session...</p>
          </>
        )}
      </div>
    </div>
  );
}
