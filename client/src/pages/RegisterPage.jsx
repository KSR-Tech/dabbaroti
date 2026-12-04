import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SocialAuthSection from '../components/SocialAuthSection';
import { ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    street: '',
    area: '',
    pincode: '',
    landmark: ''
  });
  const [loading, setLoading] = useState(false);
  const [oauthError, setOauthError] = useState('');

  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const errParam = searchParams.get('oauth_error');
    if (errParam) {
      setOauthError(errParam);
      toast.error(errParam);
      searchParams.delete('oauth_error');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, toast]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setOauthError('');
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.password && formData.password.length < 6) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    const result = await register(formData);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="container py-5 d-flex align-items-center justify-content-center font-sans" style={{ minHeight: '80vh' }}>
      <div className="card dr-card p-4 p-md-5 shadow-lg w-100" style={{ maxWidth: '500px' }}>

        {/* Header */}
        <div className="text-center mb-4">
          <div className="logo-badge mb-3 shadow" style={{ width: '68px', height: '68px', borderWidth: '3px' }}>
            <img src="/logo.jpg" alt="Dabba Roti Logo" />
          </div>
          <h3 className="font-serif fw-bold text-roast mb-1">Create an Account</h3>
          <p className="small text-secondary fw-bold text-uppercase mb-1" style={{ fontSize: '0.65rem' }}>
            Desi Food • Freshly Packed
          </p>
          <p className="text-muted small mb-0">Subscribe and savor authentic home-cooked meals every day</p>
        </div>

        {oauthError && (
          <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
            {oauthError}
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 small">
          <div className="row g-2">
            <div className="col-12 col-sm-6">
              <label htmlFor="reg-name" className="form-label fw-bold text-dark mb-1">Full Name *</label>
              <input
                id="reg-name"
                type="text"
                required
                autoComplete="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Aarav Sharma"
                className="form-control form-control-sm rounded-3 bg-light"
              />
            </div>
            <div className="col-12 col-sm-6">
              <label htmlFor="reg-phone" className="form-label fw-bold text-dark mb-1">Phone Number *</label>
              <input
                id="reg-phone"
                type="tel"
                required
                autoComplete="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 7055711006"
                className="form-control form-control-sm rounded-3 bg-light"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="form-label fw-bold text-dark mb-1">Email Address *</label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="aarav@example.com"
              className="form-control form-control-sm rounded-3 bg-light"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="form-label fw-bold text-dark mb-1">Password (Optional)</label>
            <input
              id="reg-password"
              type="password"
              minLength={6}
              autoComplete="new-password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Optional — at least 8 characters"
              className="form-control form-control-sm rounded-3 bg-light"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-terracotta w-100 py-2 rounded-3 fw-bold small d-flex align-items-center justify-content-center gap-2 mt-2"
          >
            {loading ? (
              <span>Creating Account...</span>
            ) : (
              <>
                <span>Register &amp; Start Eating Well</span>
                <ArrowRight size={16} aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        {/* OR Separator + Social Registration Options */}
        <SocialAuthSection mode="register" redirectTo="/dashboard" onError={setOauthError} />

        <div className="text-center small text-muted mt-4">
          Already have an account?{' '}
          <Link to="/login" className="fw-bold text-secondary text-decoration-none">
            Login
          </Link>
        </div>

      </div>
    </div>
  );
}
