import { apiRequest } from './apiClient';

export const getCategories = async () => {
  const data = await apiRequest('/categories');
  return data.categories || [];
};

export const createCategory = async (name) => {
  const data = await apiRequest('/categories', {
    method: 'POST',
    auth: 'admin',
    body: JSON.stringify({ name }),
  });
  return data.category;
};

export const renameCategory = async (oldName, newName) => {
  return apiRequest('/categories/rename', {
    method: 'PATCH',
    auth: 'admin',
    body: JSON.stringify({ oldName, newName }),
  });
};

export const deleteCategory = async (name, replacementCategory = '') => {
  return apiRequest('/categories', {
    method: 'DELETE',
    auth: 'admin',
    body: JSON.stringify({ name, replacementCategory }),
  });
};
