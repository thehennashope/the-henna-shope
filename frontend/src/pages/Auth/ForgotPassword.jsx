import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import {
  forgotUserPassword,
  resetUserPassword,
  verifyUserResetOtp,
} from '../../services/userAuthService';
import {
  isValidEmail,
  validatePasswordStrength,
} from '../../utils/passwordValidation';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function handleSendOtp(e) {
    e?.preventDefault();
    setError('');
    setInfo('');

    const normalized = email.trim().toLowerCase();
    if (!isValidEmail(normalized)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);
      const data = await forgotUserPassword(normalized);
      setEmail(normalized);
      setInfo(data.message);
      setCooldown(60);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (cooldown > 0 || loading) return;
    setError('');
    setInfo('');
    try {
      setLoading(true);
      const data = await forgotUserPassword(email);
      setInfo(data.message);
      setOtp('');
      setCooldown(60);
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    try {
      setLoading(true);
      const data = await verifyUserResetOtp(email, otp.trim());
      setResetToken(data.resetToken);
      setInfo('OTP verified. Set your new password below.');
      setStep(3);
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError('');
    setInfo('');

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
      setLoading(true);
      await resetUserPassword(email, resetToken, newPassword, confirmPassword);
      navigate('/login', {
        replace: true,
        state: {
          successMessage:
            'Password reset successfully. Please sign in with your new password.',
        },
      });
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-heading">
          {step === 2 ? (
            <ShieldCheck size={32} style={{ color: '#294b38' }} />
          ) : (
            <KeyRound size={32} style={{ color: '#294b38' }} />
          )}
          <span className="eyebrow" style={{ display: 'block', marginTop: 10 }}>
            ACCOUNT RECOVERY
          </span>
          <h1>
            {step === 1 && (
              <>
                Forgot <em>Password</em>
              </>
            )}
            {step === 2 && (
              <>
                Verify <em>OTP</em>
              </>
            )}
            {step === 3 && (
              <>
                Reset <em>Password</em>
              </>
            )}
          </h1>
          <p>
            {step === 1 &&
              'Enter your registered email address to receive a 6-digit verification code.'}
            {step === 2 && `Enter the 6-digit code sent to ${email}.`}
            {step === 3 && 'Create a strong new password for your account.'}
          </p>
        </div>

        {step === 1 && (
          <form className="auth-form" onSubmit={handleSendOtp}>
            <div className="auth-field">
              <label htmlFor="fp-email">Email Address</label>
              <div className="auth-input">
                <Mail size={17} />
                <input
                  id="fp-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className="button dark auth-submit"
              disabled={loading}
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="auth-form" onSubmit={handleVerifyOtp}>
            <div className="auth-field">
              <label htmlFor="fp-otp">6-Digit OTP</label>
              <div className="auth-input">
                <input
                  id="fp-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  maxLength={6}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </div>

            {info && <p className="auth-success">{info}</p>}
            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className="button dark auth-submit"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="auth-switch" style={{ marginTop: 10 }}>
              Didn't receive the code?{' '}
              <button
                type="button"
                className="auth-resend"
                onClick={handleResendOtp}
                disabled={cooldown > 0 || loading}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form className="auth-form" onSubmit={handleResetPassword}>
            <div className="auth-field">
              <label htmlFor="fp-new-pass">New Password</label>
              <div className="auth-input">
                <Lock size={17} />
                <input
                  id="fp-new-pass"
                  type={showNew ? 'text' : 'password'}
                  placeholder="At least 8 chars, letters & numbers"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Hide password' : 'Show password'}
                >
                  {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="fp-confirm-pass">Confirm Password</label>
              <div className="auth-input">
                <Lock size={17} />
                <input
                  id="fp-confirm-pass"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Confirm your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {info && <p className="auth-success">{info}</p>}
            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className="button dark auth-submit"
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <Link to="/login" className="auth-back">
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}
