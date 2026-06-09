import axiosInstance from '../api/axiosInstance.js';
import { AUTH_API } from '../config/config.js';

/**
 * Login user with email and password
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} User data with token
 */
export const login = async (credentials) => {
  const res = await axiosInstance.post(AUTH_API.LOGIN, credentials);
  return res.data.data;
};

/**
 * Register a new user
 * @param {Object} formData - { name, email, password, isAdmin }
 * @returns {Promise<Object>} User data with token
 */
export const register = async (formData) => {
  const res = await axiosInstance.post(AUTH_API.REGISTER, formData);
  return res.data.data;
};