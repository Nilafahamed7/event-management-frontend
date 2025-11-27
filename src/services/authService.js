import api from '../config/api';
import { setAuth } from '../utils/auth';

export const signUp = async (name, email, password) => {
  const response = await api.post('/auth/signup', { name, email, password });
  if (response.data.token) {
    setAuth(response.data.token, {
      _id: response.data._id,
      name: response.data.name,
      email: response.data.email
    });
  }
  return response.data;
};

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.token) {
    setAuth(response.data.token, {
      _id: response.data._id,
      name: response.data.name,
      email: response.data.email
    });
  }
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};


