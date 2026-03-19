import { Platform } from 'react-native';

let storage = {};

// Simple in-memory storage fallback (replace with AsyncStorage in production)
export const setToken = async (token) => {
  storage.token = token;
};

export const getToken = async () => {
  return storage.token || null;
};

export const removeToken = async () => {
  delete storage.token;
};

export const setUser = async (user) => {
  storage.user = JSON.stringify(user);
};

export const getUser = async () => {
  const user = storage.user;
  return user ? JSON.parse(user) : null;
};

export const removeUser = async () => {
  delete storage.user;
};

export const clearAll = async () => {
  storage = {};
};
