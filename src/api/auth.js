import api from './axios';

// Login User API call
export const loginUser = async (data) => {
  return api.post('/users/login', data);
};

// Register User API call
export const registerUser = async (user) => {
  // Note: Backend endpoint is /signup, but user requested /register for consistency with instruction.
  // If /register doesn't work, this path should be changed to /users/signup.
  return api.post('/users/register', user);
};
