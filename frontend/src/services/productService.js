import { apiRequest } from './apiClient';
import { normalizeProduct } from '../utils/formatters';

export const getProducts = async () => {
  const data = await apiRequest('/products');
  return (data.products || []).map(normalizeProduct);
};

export const getProductById = async (id) => {
  const data = await apiRequest(`/products/${encodeURIComponent(id)}`);
  return normalizeProduct(data.product);
};

export const createProduct = async (productData) => {
  const data = await apiRequest('/products', {
    method: 'POST',
    auth: 'admin',
    body: JSON.stringify(productData),
  });
  return normalizeProduct(data.product);
};

export const updateProduct = async (id, productData) => {
  const data = await apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    auth: 'admin',
    body: JSON.stringify(productData),
  });
  return normalizeProduct(data.product);
};

export const deleteProduct = async (id) => {
  return apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: 'admin',
  });
};

export const uploadProductImage = async (file) => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      'Cloudinary configuration missing: add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to frontend/.env.'
    );
  }

  const uploadData = new FormData();
  uploadData.append('file', file);
  uploadData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: uploadData,
    }
  );
  const result = await response.json();

  if (!response.ok || !result.secure_url) {
    throw new Error(result.error?.message || 'Image upload failed. Please try again.');
  }

  return result.secure_url;
};
