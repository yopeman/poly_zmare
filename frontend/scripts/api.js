import axios from 'axios';
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:7000';

export const unprotectedApi = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

export const protectedApi = axios.create({
    baseURL: BASE_URL,
    // Remove the hardcoded Authorization header from here
});

// Request interceptor to add auth token
protectedApi.interceptors.request.use(async (config) => {
  try {
    // Try different possible storage keys
    const token = await AsyncStorage.getItem("token") || 
                  await AsyncStorage.getItem("authToken") ||
                  await AsyncStorage.getItem("userToken");
    
    console.log("Retrieved token from storage:", token ? "Yes" : "No");
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("Authorization header set");
    } else {
      console.log("No token found in storage");
    }
    
    return config;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return config;
  }
});

// Response interceptor to handle token errors
protectedApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('Authentication error, redirect to login');
      // You might want to redirect to login page here
    }
    return Promise.reject(error);
  }
);