const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const buildHeaders = (token, customHeaders = {}) => {
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...customHeaders,
  });

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return headers;
};

export const apiClient = async (path, options = {}) => {
  const { token, method = 'GET', body, headers: customHeaders } = options;

  const fetchOptions = {
    method,
    headers: buildHeaders(token, customHeaders),
  };

  if (body) {
    fetchOptions.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, fetchOptions);

  let payload = null;
  try {
    payload = await response.json();
  } catch (error) {
    // Response might not have JSON body (e.g., 204) — ignore parsing errors
  }

  if (!response.ok) {
    const error = new Error(payload?.message || 'Request failed');
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
};

export default apiClient;

