import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LogIn, Mail, X } from 'lucide-react';
import { adminLogin, forgotAdminPassword } from '../../../services/authService';
import { useAuth } from '../../../context/AuthContext';
import { isValidEmail } from '../../../utils/passwordValidation';
import LoadingSpinner from '../../../components/LoadingSpinner';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminUser, adminSessionChecked, loginAdminSuccess } = useAuth();

  const successMessage = location.state?.successMessage || '';

  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!adminSessionChecked) {
    return <LoadingSpinner fullScreen message="Checking admin session..." />;
  }

  if (adminUser) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);
      setError('');

      const data = await adminLogin(email, password);
      loginAdminSuccess(data.admin);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to login');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError('');
    setForgotSent('');

    const normalized = forgotEmail.trim().toLowerCase();
    if (!isValidEmail(normalized)) {
      setError('Please enter a valid admin email address.');
      return;
    }

    try {
      setLoading(true);
      const data = await forgotAdminPassword(normalized);
      setForgotSent(data.message);
    } catch (err) {
      setError(err.message || 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-screen">
      <section className="admin-login-card">
        <div className="admin-login-header">
          <div>
            <div className="admin-login-brand">
              <div className="admin-login-brand-icon">
                <img
                  src="/images/henna-shope-logo2.png"
                  alt="The Henna Shope logo"
                  className="admin-login-logo"
                />
              </div>
              <span style={{ fontWeight: 700, letterSpacing: '1px' }}>
                THE HENNA SHOPE
              </span>
            </div>

            <div className="admin-login-eyebrow">STORE MANAGEMENT</div>
            <h2 className="admin-login-title">
              {mode === 'login' ? 'Welcome Back' : 'Reset Admin Password'}
            </h2>
            <p className="admin-login-subtitle">
              {mode === 'login'
                ? 'Sign in to access your store dashboard.'
                : 'Enter your admin email to receive a secure password reset link.'}
            </p>
          </div>

          <Link
            className="admin-login-close"
            to="/"
            aria-label="Back to storefront"
          >
            <X size={19} />
          </Link>
        </div>

        {mode === 'login' ? (
          <form className="admin-login-form" onSubmit={handleSubmit}>
            {successMessage && (
              <p className="admin-login-success" role="status">
                {successMessage}
              </p>
            )}

            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="admin-password">Password</label>
            <div className="admin-password-wrap">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <div className="admin-forgot-row">
              <button
                type="button"
                className="admin-forgot-btn"
                onClick={() => {
                  setError('');
                  setForgotSent('');
                  setForgotEmail(email);
                  setMode('forgot');
                }}
              >
                Forgot Password?
              </button>
            </div>

            {error && <p className="admin-login-error">{error}</p>}

            <button
              className="admin-login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login to Dashboard'}
              <LogIn size={17} />
            </button>
          </form>
        ) : (
          <form className="admin-login-form" onSubmit={handleForgotSubmit}>
            <label htmlFor="admin-forgot-email">Admin Email Address</label>
            <input
              id="admin-forgot-email"
              type="email"
              placeholder="Enter registered admin email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              required
            />

            {forgotSent && (
              <p className="admin-login-success" role="status">
                {forgotSent}
              </p>
            )}
            {error && <p className="admin-login-error">{error}</p>}

            <button
              className="admin-login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
              <Mail size={17} />
            </button>

            <button
              type="button"
              className="admin-back-link"
              onClick={() => {
                setError('');
                setMode('login');
              }}
            >
              <ArrowLeft size={15} /> Back to Admin Login
            </button>
          </form>
        )}

        <div className="admin-login-footer">SECURE ADMIN ACCESS</div>
      </section>
    </div>
  );
}
