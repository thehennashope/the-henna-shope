import React, { useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { changeUserPassword } from '../services/userAuthService';
import { validatePasswordStrength } from '../utils/passwordValidation';

export default function ChangePasswordModal({ isOpen, onClose }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  function resetAndClose() {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError('');

    if (!oldPassword) {
      setError('Current password is required.');
      return;
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      setError(strengthError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (oldPassword === newPassword) {
      setError('New password must be different from your current password.');
      return;
    }

    try {
      setLoading(true);
      const data = await changeUserPassword(
        oldPassword,
        newPassword,
        confirmPassword
      );
      resetAndClose();
      Swal.fire({
        title: 'Password Updated',
        text: data.message || 'Your password has been changed successfully.',
        icon: 'success',
        confirmButtonColor: '#294b38',
        background: '#fffdf7',
        color: '#294b38',
      });
    } catch (err) {
      setError(err.message || 'Unable to change password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
    >
      <div className="modal-card">
        <div className="modal-card-head">
          <div>
            <span className="eyebrow">SECURITY</span>
            <h2 id="change-password-title">Change Password</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={resetAndClose}
            aria-label="Close change password modal"
          >
            <X size={18} />
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="cp-old">Old Password</label>
            <div className="auth-input">
              <Lock size={16} />
              <input
                id="cp-old"
                type={showOld ? 'text' : 'password'}
                placeholder="Enter current password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowOld((v) => !v)}
                aria-label={showOld ? 'Hide password' : 'Show password'}
              >
                {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="cp-new">New Password</label>
            <div className="auth-input">
              <Lock size={16} />
              <input
                id="cp-new"
                type={showNew ? 'text' : 'password'}
                placeholder="Min 8 chars, letters & numbers"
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
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="cp-confirm">Confirm New Password</label>
            <div className="auth-input">
              <Lock size={16} />
              <input
                id="cp-confirm"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Re-enter new password"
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
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="button outline"
              onClick={resetAndClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button dark"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
