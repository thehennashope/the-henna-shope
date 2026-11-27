import { apiRequest } from './apiClient';

export const adminLogin = async (email, password) => {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (!data.token || !data.admin) {
    throw new Error('Invalid login response from server.');
  }

  localStorage.setItem('adminToken', data.token);
  localStorage.setItem('adminData', JSON.stringify(data.admin));

  return data;
};

export const getAdminProfile = async () => {
  const data = await apiRequest('/auth/me', { auth: 'admin' });
  return data.admin;
};

export const adminLogout = () => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminData');
};

export const forgotAdminPassword = async (email) => {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};

export const validateAdminResetToken = async (token) => {
  return apiRequest(`/auth/reset-password/${encodeURIComponent(token)}/validate`);
};

export const resetAdminPassword = async (token, newPassword, confirmPassword) => {
  return apiRequest(`/auth/reset-password/${encodeURIComponent(token)}`, {
    method: 'POST',
    body: JSON.stringify({ newPassword, confirmPassword }),
  });
};
