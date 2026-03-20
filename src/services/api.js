import axios from 'axios';

// Create three separate Axios instances for each microservice using Environment Variables
const userService = axios.create({
  baseURL: import.meta.env.VITE_USER_SERVICE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const projectService = axios.create({
  baseURL: import.meta.env.VITE_PROJECT_SERVICE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const issueService = axios.create({
  baseURL: import.meta.env.VITE_ISSUE_SERVICE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response Interceptor for Global Error Handling
const addResponseInterceptor = (instance, serviceName) => {
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      console.error(`[${serviceName}] API Error:`, error.response?.data || error.message);
      return Promise.reject(error);
    }
  );
};

// Request Interceptor for Debugging
const addDebugInterceptor = (instance, serviceName) => {
  instance.interceptors.request.use(
    (config) => {
      const userId = sessionStorage.getItem('userId');
      if (userId) {
        console.log(`[${serviceName}] Request by userId: ${userId} to ${config.url}`);
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
};

[userService, projectService, issueService].forEach((instance, index) => {
  const names = ['User Service', 'Project Service', 'Issue Service'];
  addDebugInterceptor(instance, names[index]);
  addResponseInterceptor(instance, names[index]);
});

export { userService, projectService, issueService };
