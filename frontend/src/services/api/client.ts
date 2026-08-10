import axios from 'axios';

const backendUrl = import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: backendUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock interceptor can be added here based on VITE_USE_MOCK_DATA
apiClient.interceptors.request.use((config) => {
  // We can attach auth tokens here if needed
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);
