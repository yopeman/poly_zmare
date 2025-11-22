import axios from 'axios';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "@/constants/baseurl";

export const unprotectedApi = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

export const protectedApi = axios.create({
    baseURL: BASE_URL,
});

protectedApi.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem("token") || 
                  await AsyncStorage.getItem("authToken") ||
                  await AsyncStorage.getItem("userToken");
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  } catch (error) {
    return config;
  }
});

protectedApi.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);