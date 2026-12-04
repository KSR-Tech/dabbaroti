import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import SocialAuthSection from '../components/SocialAuthSection';
import { Lock, Mail, ArrowRight, X, KeyRound } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthError, setOauthError] = useState('');

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [devResetPath, setDevResetPath] = useState('');

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    const errParam = searchParams.get('oauth_error');
    if (errParam) {
      setOauthError(errParam);
      toast.error(errParam);
      searchParams.delete('oauth_error');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setOauthError('');
    if (!email || !password) {
      const msg = 'Please enter email and password';
      setOauthError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate(from);
      }
    } else {
      setOauthError(result.message || 'Invalid email or password');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error('Please enter your email address');
      return;
    }
    setForgotLoading(true);
    setForgotMessage('');
    setDevResetPath('');
    try {
      const res = await api.forgotPassword(forgotEmail);
      setForgotMessage(res.message || 'If an account exists with that email, a reset link has been sent.');
      if (res.devResetPath) {
        setDevResetPath(res.devResetPath);
      }
      toast.success('Password reset instructions generated');
    } catch (err) {
      toast.error(err.message || 'Unable to process request');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="container py-5 d-flex align-items-center justify-content-center font-sans" style={{ minHeight: '75vh' }}>
      <div className="card dr-card p-4 p-md-5 shadow-lg w-100" style={{ maxWidth: '460px' }}>

        {/* Logo and Tagline */}
        <div className="text-center mb-4">
          <div className="logo-badge mb-3 shadow" style={{ width: '68px', height: '68px', borderWidth: '3px' }}>
            <img src="/logo.jpg" alt="Dabba Roti Logo" />
          </div>
          <h3 className="font-serif fw-bold text-roast mb-1">Welcome Back</h3>
          <p className="small text-secondary fw-bold text-uppercase mb-1" style={{ fontSize: '0.65rem' }}>
            Desi Food • Freshly Packed
          </p>
          <p className="text-muted small mb-0">Sign in to manage your tiffin subscriptions</p>
        </div>

        {oauthError && (
          <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
            {oauthError}
          </div>
        )}

        {/* Traditional Email & Password Login Form */}
        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 small" noValidate={false}>
          <div>
            <label htmlFor="login-email" className="form-label fw-bold text-dark mb-1">
              Email Address
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">
                <Mail size={16} className="text-muted" aria-hidden="true" />
              </span>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="form-control rounded-end-3 border-start-0 bg-light"
              />
            </div>
          </div>

          <div>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label htmlFor="login-password" className="form-label fw-bold text-dark mb-0">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotMessage('');
                  setDevResetPath('');
                  setShowForgotModal(true);
                }}
                className="btn btn-link p-0 text-terracotta fw-semibold text-decoration-none small"
                style={{ fontSize: '0.8rem' }}
              >
                Forgot Password?
              </button>
            </div>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">
                <Lock size={16} className="text-muted" aria-hidden="true" />
              </span>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-control rounded-end-3 border-start-0 bg-light"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-terracotta w-100 py-2 rounded-3 fw-bold small d-flex align-items-center justify-content-center gap-2 mt-1"
          >
            {loading ? (
              <span>Signing In...</span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={16} aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        {/* OR Separator + Social Login Options */}
        <SocialAuthSection mode="login" redirectTo={from} onError={setOauthError} />

        <div className="text-center small text-muted mt-4">
          Don't have an account?{' '}
          <Link to="/register" className="fw-bold text-secondary text-decoration-none">
            Register
          </Link>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="modal-backdrop-responsive"
          style={{ backgroundColor: 'rgba(34, 11, 4, 0.55)', zIndex: 1055 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowForgotModal(false);
          }}
        >
          <div className="card dr-card p-4 shadow-lg modal-card-responsive" style={{ maxWidth: '420px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2">
                <KeyRound size={20} className="text-terracotta" aria-hidden="true" />
                <h5 id="forgot-password-title" className="font-serif fw-bold text-roast mb-0">
                  Reset Your Password
                </h5>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-light rounded-circle p-1"
                aria-label="Close modal"
                onClick={() => setShowForgotModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-muted small mb-3">
              Enter your registered email address and we'll generate a secure link to reset your password.
            </p>

            <form onSubmit={handleForgotSubmit} className="d-flex flex-column gap-3 small">
              <div>
                <label htmlFor="forgot-email" className="form-label fw-bold text-dark mb-1">
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="form-control bg-light rounded-3"
                />
              </div>

              {forgotMessage && (
                <div className="alert alert-success py-2 px-3 small rounded-3 mb-0" role="status">
                  <div>{forgotMessage}</div>
                  {devResetPath && (
                    <div className="mt-2 pt-2 border-top">
                      <Link
                        to={devResetPath}
                        onClick={() => setShowForgotModal(false)}
                        className="fw-bold text-roast text-decoration-underline"
                      >
                        Open Password Reset Page →
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <div className="d-flex gap-2 justify-content-end mt-1">
                <button
                  type="button"
                  className="btn btn-outline-roast rounded-3 px-3 py-2 small"
                  onClick={() => setShowForgotModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="btn btn-terracotta rounded-3 px-4 py-2 small fw-bold"
                >
                  {forgotLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
