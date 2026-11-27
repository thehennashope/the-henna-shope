import { apiRequest } from './apiClient';

export const getUsers = async () => {
  const data = await apiRequest('/users', { auth: 'admin' });
  return data.users || [];
};

export const toggleUserBlock = async (userId, isBlocked) => {
  return apiRequest(`/users/${encodeURIComponent(userId)}/block`, {
    method: 'PATCH',
    auth: 'admin',
    body: JSON.stringify({ isBlocked }),
  });
};
