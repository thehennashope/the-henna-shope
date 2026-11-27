import { apiRequest } from './apiClient';

export const userSignup = async (name, email, password) => {
  return apiRequest('/users/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
};

export const verifyEmail = async (email, otp) => {
  const data = await apiRequest('/users/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });

  localStorage.setItem('userToken', data.token);
  localStorage.setItem('userData', JSON.stringify(data.user));
  window.dispatchEvent(new Event('henna-auth-changed'));

  return data;
};

export const resendOTP = async (email) => {
  return apiRequest('/users/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};

export const userLogin = async (email, password) => {
  const data = await apiRequest('/users/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem('userToken', data.token);
  localStorage.setItem('userData', JSON.stringify(data.user));
  window.dispatchEvent(new Event('henna-auth-changed'));

  return data;
};

export const userLogout = () => {
  localStorage.removeItem('userToken');
  localStorage.removeItem('userData');
  window.dispatchEvent(new Event('henna-auth-changed'));
};

export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('userData');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export const isUserLoggedIn = () => {
  return Boolean(localStorage.getItem('userToken'));
};

export const getCustomerProfile = async () => {
  const data = await apiRequest('/users/auth/me', { auth: 'user' });
  return data.user;
};

export const forgotUserPassword = async (email) => {
  return apiRequest('/users/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};

export const verifyUserResetOtp = async (email, otp) => {
  return apiRequest('/users/auth/verify-reset-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
};

export const resetUserPassword = async (
  email,
  resetToken,
  newPassword,
  confirmPassword
) => {
  return apiRequest('/users/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, resetToken, newPassword, confirmPassword }),
  });
};

export const changeUserPassword = async (
  oldPassword,
  newPassword,
  confirmPassword
) => {
  const data = await apiRequest('/users/auth/change-password', {
    method: 'POST',
    auth: 'user',
    body: JSON.stringify({ oldPassword, newPassword, confirmPassword }),
  });

  if (data.token) {
    localStorage.setItem('userToken', data.token);
  }
  return data;
};
