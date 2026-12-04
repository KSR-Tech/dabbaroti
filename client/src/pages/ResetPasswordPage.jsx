import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Lock, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid or missing reset token. Please request a new password reset link.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.resetPassword({ token, password });
      if (res.success) {
        setDone(true);
        toast.success(res.message || 'Password updated successfully!');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
      toast.error(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 d-flex align-items-center justify-content-center font-sans" style={{ minHeight: '75vh' }}>
      <div className="card dr-card p-4 p-md-5 shadow-lg w-100" style={{ maxWidth: '440px' }}>
        <div className="text-center mb-4">
          <div className="logo-badge mb-3 shadow" style={{ width: '68px', height: '68px', borderWidth: '3px' }}>
            <img src="/logo.jpg" alt="Dabba Roti Logo" />
          </div>
          <h3 className="font-serif fw-bold text-roast mb-1">Reset Password</h3>
          <p className="text-muted small mb-0">Create a new secure password for your Dabba Roti account</p>
        </div>

        {done ? (
          <div className="text-center py-3">
            <CheckCircle2 size={44} className="text-leaf mb-3" />
            <h5 className="font-serif fw-bold text-roast mb-2">Password Updated!</h5>
            <p className="text-muted small mb-4">Redirecting you to the login page...</p>
            <Link to="/login" className="btn btn-terracotta w-100 py-2 rounded-3 fw-bold small">
              Go to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 small">
            {error && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-0" role="alert">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="reset-password" className="form-label fw-bold text-dark mb-1">New Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <Lock size={16} className="text-muted" aria-hidden="true" />
                </span>
                <input
                  id="reset-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="at least 8 characters"
                  className="form-control rounded-end-3 border-start-0 bg-light"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reset-confirm-password" className="form-label fw-bold text-dark mb-1">Confirm New Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <Lock size={16} className="text-muted" aria-hidden="true" />
                </span>
                <input
                  id="reset-confirm-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="form-control rounded-end-3 border-start-0 bg-light"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-terracotta w-100 py-2 rounded-3 fw-bold small d-flex align-items-center justify-content-center gap-2 mt-2"
            >
              {loading ? (
                <span>Updating Password...</span>
              ) : (
                <>
                  <span>Update Password</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </>
              )}
            </button>

            <div className="text-center small text-muted mt-2">
              <Link to="/login" className="fw-bold text-secondary text-decoration-none">
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
