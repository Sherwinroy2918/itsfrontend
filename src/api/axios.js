import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8087/api', // API Gateway base URL
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Added to handle CORS preflight requests and cookies
});

// Request interceptor to add Authorization header
api.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('user'); // Reading from localStorage as requested
    if (user) {
      try {
        const userData = JSON.parse(user);
        if (userData && userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`;
        }
      } catch (e) {
        console.error("Failed to parse user from localStorage:", e);
        // Optionally handle error, e.g., clear invalid user data
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
