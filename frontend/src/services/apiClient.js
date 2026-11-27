import API from '../api';

export async function parseResponse(response) {
  const text = await response.text();
  let data = {};

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        `Server returned an invalid response. Status: ${response.status}`
      );
    }
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed: ${response.status}`);
  }

  return data;
}

export async function apiRequest(endpoint, options = {}) {
  const { auth = null, headers = {}, ...rest } = options;

  const requestHeaders = { ...headers };

  if (rest.body && !(rest.body instanceof FormData) && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth === 'admin') {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      throw new Error('Your admin session has expired. Please log in again.');
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  } else if (auth === 'user') {
    const token = localStorage.getItem('userToken');
    if (!token) {
      throw new Error('Please sign in to continue.');
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API}${endpoint}`, {
      ...rest,
      headers: requestHeaders,
    });
    return await parseResponse(response);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error('Network error: Unable to reach the server. Please check your connection.');
    }
    throw err;
  }
}
