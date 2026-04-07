// services/api.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.0.38:8280/api/v1';


const api = axios.create({
  baseURL: API_URL,
  timeout: 80000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Enhanced Request interceptor with async/await
api.interceptors.request.use(
  async (config) => {
    try {
      // Get token asynchronously
      const token = await AsyncStorage.getItem('token');
      
      console.log('🔑 TOKEN FROM AsyncStorage:', token ? `Found (${token.substring(0, 20)}...)` : 'NOT FOUND');
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('✅ Authorization header SET');
      } else {
        console.log('❌ NO Authorization header will be sent');
      }
      
      console.log('🚀 REQUEST DETAILS:', {
        method: config.method?.toUpperCase(),
        fullUrl: config.baseURL + config.url,
        headers: {
          Authorization: config.headers.Authorization ? 'Present' : 'Missing',
          'Content-Type': config.headers['Content-Type'],
          'Accept': config.headers['Accept']
        }
      });
      
      return config;
    } catch (error) {
      console.error('❌ REQUEST INTERCEPTOR ERROR:', error);
      return config;
    }
  },
  (error) => {
    console.error('❌ REQUEST INTERCEPTOR ERROR:', error);
    return Promise.reject(error);
  }
);

// Enhanced Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ RESPONSE SUCCESS:', {
      status: response.status,
      url: response.config.url,
      dataKeys: Object.keys(response.data || {}),
      hasToken: !!(response.data?.token || response.data?.data?.token)
    });
    
    // Check if response contains a new token
    if (response.data?.token || response.data?.data?.token) {
      const token = response.data.token || response.data.data.token;
      console.log('🔄 New token in response:', token.substring(0, 20) + '...');
      // Optionally store the new token
      AsyncStorage.setItem('token', token).catch(err => {
        console.error('Failed to store token:', err);
      });
    }
    
    return response.data;
  },
  async (error) => {
    console.error('❌ RESPONSE ERROR:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.baseURL + error.config?.url,
      method: error.config?.method?.toUpperCase(),
      errorMessage: error.response?.data?.message || error.message,
      errorData: error.response?.data
    });
    
    // Log request headers that were sent
    console.log('📨 REQUEST HEADERS THAT WERE SENT:', error.config?.headers);
    
    // Handle 401 errors
    if (error.response?.status === 401) {
      console.log('🔐 UNAUTHORIZED ERROR - Token may be invalid or missing');
      try {
        const currentToken = await AsyncStorage.getItem('token');
        console.log('🗑️ Current token before clearing:', currentToken ? 'Exists' : 'Already empty');
        await AsyncStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
      } catch (storageError) {
        console.error('Error clearing token:', storageError);
      }
    }
    
    // Return consistent error format
    const errorResponse = {
      success: false,
      error: error.response?.data?.error || {
        status: error.response?.status || 500,
        message: error.response?.data?.message || error.message || 'Network Error'
      }
    };
    
    return Promise.reject(errorResponse);
  }
);

export default api;