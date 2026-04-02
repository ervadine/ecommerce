// services/AuthService.js
import api from "../api/appApi";
import AsyncStorage from "@react-native-async-storage/async-storage";
const AuthService = {
  register: async (userData) => {
    try {
      console.log('🔐 Register request data:', userData);
      const response = await api.post("/users/register", userData);
      console.log('✅ Register response:', response);
      
      // Extract token from response (handle different response structures)
      let token = null;
      
      if (response.token) {
        token = response.token;
      } else if (response.data && response.data.token) {
        token = response.data.token;
      } else if (response.data && response.data.data && response.data.data.token) {
        token = response.data.data.token;
      }
      
      console.log('🔑 Extracted token:', token ? 'Yes' : 'No');
      
      if (token) {
       await AsyncStorage.setItem("token", token);
        // Update axios default headers for future requests
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      
      return response;
    } catch (error) {
      console.error('❌ Registration error:', error);
      throw error;
    }
  },

 login: async (credentials) => {
    try {
      console.log('🔐 Login request data:', credentials);
      console.log('🌐 Full URL will be:', api.defaults.baseURL + '/users/login');
      
      const response = await api.post("/users/login", credentials);
      console.log('✅ Login response:', response);
      
      // Extract token from response
      let token = null;
      
   
      token = response.data?.token;
   
      
      console.log('🔑 Extracted token:', token ? 'Yes' : 'No');
      
      if (token) {
       await AsyncStorage.setItem("token", token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Login error:', error);
      console.error('❌ Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url
      });
      throw error;
    }
  },

  logout: async () => {
    try {
     await AsyncStorage.removeItem("token");
      // Remove Authorization header
      delete api.defaults.headers.common['Authorization'];
      return { success: true, message: "Logged out successfully" };
    } catch (error) {
      console.error('❌ Logout error:', error);
      throw error;
    }
  },


// Add to your AuthService in services/AuthService.js

getAllUsers: async (params = {}) => {
  try {
    console.log('📊 Get all users request:', params);
    const response = await api.get("/users/all", { params });
    console.log('✅ Get all users response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Get all users error:', error);
    console.error('❌ Error details:', {
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url
    });
    throw error;
  }
},

  getRecentUsers: async (params = {}) => {
    try {
      console.log('📊 Get recent users request:', params);
      const response = await api.get("/users/recent", { params });
      console.log('✅ Get recent users response:', response);
      return response.data;
    } catch (error) {
      console.error('❌ Get recent users error:', error);
      console.error('❌ Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url
      });
      throw error;
    }
  },
  getProfile: async () => {
    try {
      console.log('📋 Getting user profile');
      const token =await AsyncStorage.getItem("token");
      console.log('🔑 Current token:', token ? 'Present' : 'Missing');
      
      const response = await api.get("/users/profile");
      console.log('✅ Profile response:', response);
      return response;
    } catch (error) {
      console.error('❌ Get profile error:', error);
      throw error;
    }
  },

updateProfile: async (userData) => {
  try {
    console.log('📝 Update profile data:', userData);

    const response = await api.put("/users/update-profile", userData, {
      headers: {
        'Content-Type': 'multipart/form-data', // let axios handle boundary
      },
    });

    console.log('✅ Update profile response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Update profile error:', error.response || error);
    throw error;
  }
},
  changePassword: async (passwordData) => {
    try {
      const response = await api.put("/users/change-password", passwordData);
      console.log('✅ Change password response:', response);
      return response;
    } catch (error) {
      console.error('❌ Change password error:', error);
      throw error;
    }
  },

  forgotPassword: async (email) => {
    try {
      const response = await api.post("/users/forgot-password", { email });
      console.log('✅ Forgot password response:', response);
      return response;
    } catch (error) {
      console.error('❌ Forgot password error:', error);
      throw error;
    }
  },

  resetPassword: async (token, newPassword) => {
    try {
      const response = await api.post(`/users/reset-password/${token}`, {
        password: newPassword,
      });
      console.log('✅ Reset password response:', response);
      return response;
    } catch (error) {
      console.error('❌ Reset password error:', error);
      throw error;
    }
  },

  verifyEmail: async (token) => {
    try {
      const response = await api.get(`/users/verify-email/${token}`);
      console.log('✅ Verify email response:', response);
      return response;
    } catch (error) {
      console.error('❌ Verify email error:', error);
      throw error;
    }
  },

  resendVerification: async () => {
    try {
      const response = await api.post("/users/resend-verification");
      console.log('✅ Resend verification response:', response);
      return response;
    } catch (error) {
      console.error('❌ Resend verification error:', error);
      throw error;
    }
  },

  addToWishlist: async (productId) => {
    try {
      const response = await api.post(`/users/wishlist/${productId}`);
      console.log('✅ Add to wishlist response:', response);
      return response;
    } catch (error) { 
      console.error('❌ Add to wishlist error:', error);
      throw error;
    }
  },

  removeFromWishlist: async (productId) => {
    try {
      const response = await api.delete(`/users/wishlist/${productId}`);
      console.log('✅ Remove from wishlist response:', response);
      return response;
    } catch (error) {
      console.error('❌ Remove from wishlist error:', error);
      throw error;
    }
  },

  updateAddresses: async (addresses, phone) => {
    try {
      const response = await api.put("/users/addresses", { addresses, phone });
      console.log('✅ Update addresses response:', response);
      return response;
    } catch (error) {
      console.error('❌ Update addresses error:', error);
      throw error;
    }
  },

  // Admin methods (if needed)
  getUsers: async (params = {}) => {
    try {
      const response = await api.get("/users", { params });
      return response;
    } catch (error) {
      console.error('❌ Get users error:', error);
      throw error;
    }
  },

  getUserById: async (id) => {
    try {
      const response = await api.get(`/users/user/${id}`);
      return response;
    } catch (error) {
      console.error('❌ Get user by ID error:', error);
      throw error;
    }
  },

  updateUser: async (id, userData) => {
    try {
      const response = await api.put(`/users/update-user/${id}`, userData);
      return response;
    } catch (error) {
      console.error('❌ Update user error:', error);
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/users/delete-user/${id}`);
      return response;
    } catch (error) {
      console.error('❌ Delete user error:', error);
      throw error;
    }
  },

  reactivateUser: async (id) => {
    try {
      const response = await api.put(`/users/reactivate-user/${id}`);
      return response;
    } catch (error) {
      console.error('❌ Reactivate user error:', error);
      throw error;
    }
  },

  getUserStats: async () => {
    try {
      const response = await api.get("/users/stats");
      return response;
    } catch (error) {
      console.error('❌ Get user stats error:', error);
      throw error;
    }
  },

  // Utility methods
  getToken: async() => {
    const token =await AsyncStorage.getItem("token");
    console.log('🔑 Get token:', token ? 'Present' : 'Missing');
    return token;
  },

  isAuthenticated: async() => {
    const token =await AsyncStorage.getItem("token");
    const isAuthenticated = !!token;
    console.log('🔐 Is authenticated:', isAuthenticated);
    return isAuthenticated;
  },

  // Set token manually (useful for testing)
  setToken: async(token) => {
    if (token) {
     await AsyncStorage.setItem("token", token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      console.log('🔑 Token set manually');
    }
  },

  // Clear token and auth state
  clearAuth: async() => {
   await AsyncStorage.removeItem("token");
    delete api.defaults.headers.common['Authorization'];
    console.log('🔑 Auth cleared');
  },

  // Check if token is valid by making a test request
  validateToken: async () => {
    try {
      if (!AuthService.isAuthenticated()) {
        return false;
      }
      
      // Try to get profile as a token validation test
      await AuthService.getProfile();
      return true;
    } catch (error) {
      console.log('❌ Token validation failed:', error);
      AuthService.clearAuth();
      return false;
    }
  },


getPaymentCards: async () => {
  try {
    console.log('💳 Getting payment cards');
    const response = await api.get("/users/payment-cards");
    console.log('✅ Get payment cards response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Get payment cards error:', error);
    throw error;
  }
},

getPaymentCardById: async (cardId) => {
  try {
    console.log('💳 Getting payment card by ID:', cardId);
    const response = await api.get(`/users/payment-cards/${cardId}`);
    console.log('✅ Get payment card response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Get payment card error:', error);
    throw error;
  }
},

addPaymentCard: async (cardData) => {
  try {
    console.log('💳 Adding payment card:', { ...cardData, cardNumber: '****' });
    const response = await api.post("/users/payment-cards", cardData);
    console.log('✅ Add payment card response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Add payment card error:', error);
    throw error;
  }
},

updatePaymentCard: async (cardId, updateData) => {
  try {
    console.log('💳 Updating payment card:', cardId, updateData);
    const response = await api.put(`/users/payment-cards/${cardId}`, updateData);
    console.log('✅ Update payment card response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Update payment card error:', error);
    throw error;
  }
},

deletePaymentCard: async (cardId) => {
  try {
    console.log('💳 Deleting payment card:', cardId);
    const response = await api.delete(`/users/payment-cards/${cardId}`);
    console.log('✅ Delete payment card response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Delete payment card error:', error);
    throw error;
  }
},

setDefaultPaymentCard: async (cardId) => {
  try {
    console.log('💳 Setting default payment card:', cardId);
    const response = await api.put(`/users/payment-cards/${cardId}/default`);
    console.log('✅ Set default payment card response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Set default payment card error:', error);
    throw error;
  }
},

updateCardLastUsed: async (cardId) => {
  try {
    console.log('💳 Updating card last used:', cardId);
    const response = await api.put(`/users/payment-cards/${cardId}/last-used`);
    console.log('✅ Update card last used response:', response);
    return response.data;
  } catch (error) {
    console.error('❌ Update card last used error:', error);
    throw error;
  }
}


}

export default AuthService;