import api from "./axios";

// Login User API call
export const loginUser = async (data) => {
  return api.post('/users/login', data);
};

// Register User API call
export const registerUser = async (user) => {
  return api.post('/users/signup', user);
};

