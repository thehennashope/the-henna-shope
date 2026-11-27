import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, KeyRound } from 'lucide-react';
import {
  resetAdminPassword,
  validateAdminResetToken,
} from '../../../services/authService';
import { validatePasswordStrength } from '../../../utils/passwordValidation';
import LoadingSpinner from '../../../components/LoadingSpinner';

export default function AdminResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        setChecking(true);
        await validateAdminResetToken(token);
        if (active) {
          setTokenValid(true);
        }
      } catch (err) {
        if (active) {
          setTokenValid(false);
          setTokenError(
            err.message ||
              'This reset link is invalid, expired, or has already been used.'
          );
        }
      } finally {
        if (active) setChecking(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      setError(strengthError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      await resetAdminPassword(token, newPassword, confirmPassword);
      navigate('/admin', {
        replace: true,
        state: {
          successMessage:
            'Admin password reset successfully. Please log in with your new password.',
        },
      });
    } catch (err) {
      setError(err.message || 'Unable to reset admin password.');
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return <LoadingSpinner fullScreen message="Validating reset link..." />;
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

            <div className="admin-login-eyebrow">ADMIN SECURITY</div>
            <h2 className="admin-login-title">Set New Password</h2>
            <p className="admin-login-subtitle">
              {tokenValid
                ? 'Choose a strong new password for your admin account.'
                : 'Your password reset link could not be verified.'}
            </p>
          </div>
        </div>

        {!tokenValid ? (
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="admin-token-invalid">
              <AlertCircle size={20} />
              <span>{tokenError}</span>
            </div>
            <Link to="/admin" className="admin-login-submit" style={{ textDecoration: 'none' }}>
              <ArrowLeft size={16} /> Back to Admin Login
            </Link>
          </div>
        ) : (
          <form className="admin-login-form" onSubmit={handleSubmit}>
            <label htmlFor="admin-new-pass">New Password</label>
            <div className="admin-password-wrap">
              <input
                id="admin-new-pass"
                type={showNew ? 'text' : 'password'}
                placeholder="Min 8 chars, letters & numbers"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? 'Hide password' : 'Show password'}
              >
                {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <label htmlFor="admin-confirm-pass">Confirm Password</label>
            <div className="admin-password-wrap">
              <input
                id="admin-confirm-pass"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {error && <p className="admin-login-error">{error}</p>}

            <button
              className="admin-login-submit"
              type="submit"
              disabled={submitting}
            >
              <KeyRound size={17} />
              {submitting ? 'Resetting Password...' : 'Reset Password'}
            </button>

            <Link to="/admin" className="admin-back-link" style={{ textDecoration: 'none' }}>
              <ArrowLeft size={15} /> Back to Admin Login
            </Link>
          </form>
        )}
      </section>
    </div>
  );
}
