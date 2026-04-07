// store/redux/authSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import AuthService from "../services/AuthService";
import { createSelector } from "@reduxjs/toolkit";
import AsyncStorage from '@react-native-async-storage/async-storage';

const handleAsyncError = (error) => {
  console.log("Full error object for debugging:", error);

  if (error.error && error.error.message) {
    return error.error.message;
  }

  if (error.response?.data) {
    const data = error.response.data;
     
    if (data.error && data.error.message) {
      return data.error.message;
    }
    
    if (data.message) {
      return data.message;
    }
    
    if (typeof data === 'string') {
      return data;
    }
  }
  
  if (error.message) {
    return error.message;
  }
  
  if (error.request) {
    return "Unable to connect to server. Please check your internet connection.";
  }
  
  return "An unexpected error occurred. Please try again.";
};

// User-facing thunks
export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await AuthService.register(userData);
      console.log('Registration success=>:', response?.data);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await AuthService.login(credentials);
      console.log('Login response:', response);
      return response;
    } catch (error) {
      console.log('Login error in thunk:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const data = await AuthService.logout();
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const getProfile = createAsyncThunk(
  "auth/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const data = await AuthService.getProfile();
      console.log('getProfile response:', data);
      return data;
    } catch (error) {
      console.log('getProfile error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (userData, { rejectWithValue }) => {
    try {
      const data = await AuthService.updateProfile(userData);
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const data = await AuthService.changePassword(passwordData);
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const data = await AuthService.forgotPassword(email);
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      const data = await AuthService.resetPassword(token, newPassword);
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const verifyEmail = createAsyncThunk(
  "auth/verifyEmail",
  async (token, { rejectWithValue }) => {
    try {
      const data = await AuthService.verifyEmail(token);
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const resendVerification = createAsyncThunk(
  "auth/resendVerification",
  async (_, { rejectWithValue }) => {
    try {
      const data = await AuthService.resendVerification();
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const addToWishlist = createAsyncThunk(
  "auth/addToWishlist", 
  async (productId, { rejectWithValue }) => {
    try {
      const data = await AuthService.addToWishlist(productId);
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const removeFromWishlist = createAsyncThunk(
  "auth/removeFromWishlist",
  async (productId, { rejectWithValue }) => {
    try { 
      const data = await AuthService.removeFromWishlist(productId);
      return data;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const updateAddresses = createAsyncThunk(
  "auth/updateAddresses",
  async (addresses, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateAddresses(addresses);
      
      if (response.data) {
        return {
          data: response.data.data || response.data,
          message: response.data.message || 'Addresses updated successfully'
        };
      } else {
        return {
          data: response.data || response,
          message: response.message || 'Addresses updated successfully'
        };
      }
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Load initial state from AsyncStorage
export const loadInitialAuthState = createAsyncThunk(
  'auth/loadInitialState',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      return {
        token,
        user,
        isAuthenticated: !!token && !!user
      };
    } catch (error) {
      console.error('Error loading auth state:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Add these payment card thunks after your existing thunks

// Payment Card Thunks
export const getPaymentCards = createAsyncThunk(
  "auth/getPaymentCards",
  async (_, { rejectWithValue }) => {
    try {
      const response = await AuthService.getPaymentCards();
      console.log('getPaymentCards response:', response);
      return response;
    } catch (error) {
      console.log('getPaymentCards error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const getPaymentCardById = createAsyncThunk(
  "auth/getPaymentCardById",
  async (cardId, { rejectWithValue }) => {
    try {
      const response = await AuthService.getPaymentCardById(cardId);
      console.log('getPaymentCardById response:', response);
      return response;
    } catch (error) {
      console.log('getPaymentCardById error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const addPaymentCard = createAsyncThunk(
  "auth/addPaymentCard",
  async (cardData, { rejectWithValue }) => {
    try {
      const response = await AuthService.addPaymentCard(cardData);
      console.log('addPaymentCard response:', response);
      return response;
    } catch (error) {
      console.log('addPaymentCard error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const updatePaymentCard = createAsyncThunk(
  "auth/updatePaymentCard",
  async ({ cardId, updateData }, { rejectWithValue }) => {
    try {
      const response = await AuthService.updatePaymentCard(cardId, updateData);
      console.log('updatePaymentCard response:', response);
      return response;
    } catch (error) {
      console.log('updatePaymentCard error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const deletePaymentCard = createAsyncThunk(
  "auth/deletePaymentCard",
  async (cardId, { rejectWithValue }) => {
    try {
      const response = await AuthService.deletePaymentCard(cardId);
      console.log('deletePaymentCard response:', response);
      return { cardId, ...response };
    } catch (error) {
      console.log('deletePaymentCard error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const setDefaultPaymentCard = createAsyncThunk(
  "auth/setDefaultPaymentCard",
  async (cardId, { rejectWithValue }) => {
    try {
      const response = await AuthService.setDefaultPaymentCard(cardId);
      console.log('setDefaultPaymentCard response:', response);
      return { cardId, ...response };
    } catch (error) {
      console.log('setDefaultPaymentCard error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const updateCardLastUsed = createAsyncThunk(
  "auth/updateCardLastUsed",
  async (cardId, { rejectWithValue }) => {
    try {
      const response = await AuthService.updateCardLastUsed(cardId);
      console.log('updateCardLastUsed response:', response);
      return { cardId, ...response };
    } catch (error) {
      console.log('updateCardLastUsed error:', error);
      return rejectWithValue(handleAsyncError(error));
    }
  }
);



// store/redux/authSlice.js - Add this thunk after your other thunks

// Check Auth Status - This will verify if the user is still authenticated
export const checkAuthStatus = createAsyncThunk(
  "auth/checkStatus",
  async (_, { rejectWithValue, getState }) => {
    try {
      // First, try to get token from AsyncStorage
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      
      if (!token || !userStr) {
        // No token found, user is not authenticated
        return { isAuthenticated: false, user: null, token: null };
      }
      
      // Parse user data
      const user = JSON.parse(userStr);
      
      // Optional: Verify token with backend
      // You can call an endpoint to verify if the token is still valid
      try {
        const response = await AuthService.verifyToken(token);
        if (response && response.valid) {
          return {
            isAuthenticated: true,
            user: response.user || user,
            token: token
          };
        } else {
          // Token is invalid, clear storage
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
          return { isAuthenticated: false, user: null, token: null };
        }
      } catch (verifyError) {
        // If verification endpoint doesn't exist or fails, assume token is valid
        // but we should still check if token is expired
        console.log('Token verification failed, checking token existence only:', verifyError);
        
        // Basic token validation - check if it's expired (if JWT)
        const isTokenExpired = checkIfTokenExpired(token);
        if (isTokenExpired) {
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
          return { isAuthenticated: false, user: null, token: null };
        }
        
        return {
          isAuthenticated: true,
          user: user,
          token: token
        };
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Helper function to check if JWT token is expired
const checkIfTokenExpired = (token) => {
  try {
    if (!token) return true;
    
    // Split the token and get the payload
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    
    const payload = JSON.parse(atob(parts[1]));
    const exp = payload.exp;
    
    if (!exp) return false; // No expiration, assume valid
    
    const now = Math.floor(Date.now() / 1000);
    return exp < now;
  } catch (error) {
    console.log('Error checking token expiration:', error);
    return true;
  }
};

// Also add a simple thunk to just load from storage without verification
export const loadAuthFromStorage = createAsyncThunk(
  "auth/loadFromStorage",
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      return {
        token,
        user,
        isAuthenticated: !!token && !!user
      };
    } catch (error) {
      console.error('Error loading auth from storage:', error);
      return rejectWithValue(error.message);
    }
  }
);


// Add these to your authSlice
export const deleteUser = createAsyncThunk(
  'auth/deleteUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/users/delete-user/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const reactivateUser = createAsyncThunk(
  'auth/reactivateUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.put(`/users/reactivate-user/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);


// Initial state with defaults (no AsyncStorage here)
const initialState = {
  // User authentication state
  user: null,
  token: null,
  isAuthenticated: false,
   paymentCards: [], // Add this line
  // UI state
  isLoading: false,
  error: null, 
  success: false,
  message: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
      state.success = false;
    },
    resetAuthState: (state) => {
      state.user = null;
      state.token = null; 
      state.isAuthenticated = false;
      state.paymentCards = [];
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.message = null;
    },
    setUserFromStorage: (state, action) => {
      state.user = action.payload;
      if (state.user && state.token) {
        state.isAuthenticated = true;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Load initial state
      .addCase(loadInitialAuthState.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadInitialAuthState.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = action.payload.isAuthenticated;
      })
      .addCase(loadInitialAuthState.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        const responseData = action.payload?.data || action.payload;
        state.user = responseData?.user || responseData;
        state.token = responseData?.token;
        state.isAuthenticated = true;
        state.success = true;
        state.message = action.payload?.message || 'Registration successful';
        
        // Store in AsyncStorage
        if (state.user) {
          AsyncStorage.setItem('user', JSON.stringify(state.user));
        }
        if (state.token) {
          AsyncStorage.setItem('token', state.token);
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        
        const responseData = action.payload;
        console.log('Login response data:', responseData);
        
        if (responseData) {
          state.user = responseData.user || responseData;
          state.token = responseData.token;
          state.isAuthenticated = true;
          state.success = true;
          state.message = action.payload?.message || responseData?.message || 'Login successful';
          
          if (state.user) {
            AsyncStorage.setItem('user', JSON.stringify(state.user));
          }
          if (state.token) {
            AsyncStorage.setItem('token', state.token);
          }
        } else {
          state.error = 'Invalid response from server';
          state.success = false;
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
        state.isAuthenticated = false;
      })
      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.success = true;
        state.message = "Logged out successfully";
        
        // Clear AsyncStorage
        AsyncStorage.removeItem('user');
        AsyncStorage.removeItem('token');
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Get Profile
      .addCase(getProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        const responseData = action.payload?.data || action.payload;
        console.log('getProfile fulfilled - responseData:', responseData);
        
        let userData = responseData;
        if (responseData?.user) {
          userData = responseData.user;
        } else if (responseData?.data?.user) {
          userData = responseData.data.user;
        }
        
        state.user = userData;
        state.isAuthenticated = true;
        state.success = true;
        
        if (state.user) {
          AsyncStorage.setItem('user', JSON.stringify(state.user));
          console.log('User stored in AsyncStorage and state:', state.user);
        } else {
          console.warn('No user data found in getProfile response');
        }
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        AsyncStorage.removeItem('token');
        AsyncStorage.removeItem('user');
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        const responseData = action.payload?.data || action.payload;
        state.user = responseData?.user || responseData;
        state.success = true;
        state.message = action.payload?.message || 'Profile updated successfully';
        
        if (state.user) {
          AsyncStorage.setItem('user', JSON.stringify(state.user));
        }
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Change Password
      .addCase(changePassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload?.message || 'Password changed successfully';
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Forgot Password
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload?.message || 'Password reset email sent';
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Reset Password
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload?.message || 'Password reset successfully';
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Verify Email
      .addCase(verifyEmail.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(verifyEmail.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload?.message || 'Email verified successfully';
        if (state.user) {
          state.user.emailVerified = true;
          AsyncStorage.setItem('user', JSON.stringify(state.user));
        }
      })
      .addCase(verifyEmail.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Resend Verification
      .addCase(resendVerification.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(resendVerification.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload?.message || 'Verification email sent';
      })
      .addCase(resendVerification.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Add to Wishlist
      .addCase(addToWishlist.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(addToWishlist.fulfilled, (state, action) => {
        state.isLoading = false;
        const responseData = action.payload?.data || action.payload;
        state.user = responseData?.user || responseData;
        state.success = true;
        state.message = action.payload?.message || 'Added to wishlist';
        
        if (state.user) {
          AsyncStorage.setItem('user', JSON.stringify(state.user));
        }
      })
      .addCase(addToWishlist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Remove from Wishlist
      .addCase(removeFromWishlist.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.isLoading = false;
        const responseData = action.payload?.data || action.payload;
        state.user = responseData?.user || responseData;
        state.success = true;
        state.message = action.payload?.message || 'Removed from wishlist';
        
        if (state.user) {
          AsyncStorage.setItem('user', JSON.stringify(state.user));
        }
      })
      .addCase(removeFromWishlist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Update Addresses
      .addCase(updateAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        const responseData = action.payload?.data || action.payload;
        if (state.user && responseData?.addresses) {
          state.user.addresses = responseData.addresses;
        }
        state.success = true;
        state.message = action.payload?.message || 'Addresses updated successfully';
        
        if (state.user) {
          AsyncStorage.setItem('user', JSON.stringify(state.user));
        }
      })
      .addCase(updateAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.success = false;
      })// Add these cases inside the extraReducers builder

.addCase(getPaymentCards.pending, (state) => {
  state.isLoading = true;
  state.error = null;
})
.addCase(getPaymentCards.fulfilled, (state, action) => {
  state.isLoading = false;
  
  // Extract the cards from the response
  const responseData = action.payload?.data || action.payload;
  const cards = responseData?.cards || [];
  
  // Store payment cards in user object
  if (state.user) {
    state.user.paymentCards = cards;
  } else {
    // If user doesn't exist, create it with paymentCards
    state.user = { paymentCards: cards };
  }
  
  // Also store in a separate state if needed
  state.paymentCards = cards;
  state.success = true;
})
.addCase(getPaymentCards.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
  state.success = false;
})

// Get Payment Card By ID
.addCase(getPaymentCardById.pending, (state) => {
  state.isLoading = true;
  state.error = null;
})
.addCase(getPaymentCardById.fulfilled, (state, action) => {
  state.isLoading = false;
  state.success = true;
  state.message = action.payload?.message || 'Payment card retrieved';
})
.addCase(getPaymentCardById.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
  state.success = false;
})

// Add Payment Card
.addCase(addPaymentCard.pending, (state) => {
  state.isLoading = true;
  state.error = null;
  state.success = false;
})
.addCase(addPaymentCard.fulfilled, (state, action) => {
  state.isLoading = false;
  const responseData = action.payload?.data || action.payload;
  
  if (state.user && responseData?.card) {
    if (!state.user.paymentCards) {
      state.user.paymentCards = [];
    }
    state.user.paymentCards.push(responseData.card);
    AsyncStorage.setItem('user', JSON.stringify(state.user));
  }
  state.success = true;
  state.message = action.payload?.message || 'Payment card added successfully';
})
.addCase(addPaymentCard.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
  state.success = false;
})

// Update Payment Card
.addCase(updatePaymentCard.pending, (state) => {
  state.isLoading = true;
  state.error = null;
  state.success = false;
})
.addCase(updatePaymentCard.fulfilled, (state, action) => {
  state.isLoading = false;
  const responseData = action.payload?.data || action.payload;
  
  if (state.user && responseData?.card && state.user.paymentCards) {
    const index = state.user.paymentCards.findIndex(
      card => card._id === responseData.card._id
    );
    if (index !== -1) {
      state.user.paymentCards[index] = { ...state.user.paymentCards[index], ...responseData.card };
      AsyncStorage.setItem('user', JSON.stringify(state.user));
    }
  }
  state.success = true;
  state.message = action.payload?.message || 'Payment card updated successfully';
})
.addCase(updatePaymentCard.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
  state.success = false;
})

// Delete Payment Card
.addCase(deletePaymentCard.pending, (state) => {
  state.isLoading = true;
  state.error = null;
  state.success = false;
})
.addCase(deletePaymentCard.fulfilled, (state, action) => {
  state.isLoading = false;
  const { cardId } = action.payload;
  
  if (state.user && state.user.paymentCards) {
    state.user.paymentCards = state.user.paymentCards.filter(
      card => card._id !== cardId
    );
    AsyncStorage.setItem('user', JSON.stringify(state.user));
  }
  state.success = true;
  state.message = action.payload?.message || 'Payment card deleted successfully';
})
.addCase(deletePaymentCard.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
  state.success = false;
})

// Set Default Payment Card
.addCase(setDefaultPaymentCard.pending, (state) => {
  state.isLoading = true;
  state.error = null;
  state.success = false;
})
.addCase(setDefaultPaymentCard.fulfilled, (state, action) => {
  state.isLoading = false;
  const { cardId } = action.payload;
  
  if (state.user && state.user.paymentCards) {
    // Update all cards: set the selected card as default, others as false
    state.user.paymentCards = state.user.paymentCards.map(card => ({
      ...card,
      isDefault: card._id === cardId
    }));
    AsyncStorage.setItem('user', JSON.stringify(state.user));
  }
  state.success = true;
  state.message = action.payload?.message || 'Default payment card updated';
})
.addCase(setDefaultPaymentCard.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
  state.success = false;
})

.addCase(updateCardLastUsed.pending, (state) => {
  state.isLoading = true;
  state.error = null;
})
.addCase(updateCardLastUsed.fulfilled, (state, action) => {
  state.isLoading = false;
  const { cardId } = action.payload;
  
  if (state.user && state.user.paymentCards) {
    const card = state.user.paymentCards.find(c => c._id === cardId);
    if (card) {
      card.lastUsed = new Date().toISOString();
      AsyncStorage.setItem('user', JSON.stringify(state.user));
    }
  }
  state.success = true;
})
.addCase(updateCardLastUsed.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
}).addCase(checkAuthStatus.pending, (state) => {
  state.isLoading = true;
  state.error = null;
})
.addCase(checkAuthStatus.fulfilled, (state, action) => {
  state.isLoading = false;
  state.isAuthenticated = action.payload.isAuthenticated;
  state.user = action.payload.user;
  state.token = action.payload.token;
  
  // If not authenticated, clear everything
  if (!action.payload.isAuthenticated) {
    state.user = null;
    state.token = null;
    state.paymentCards = [];
  }
})
.addCase(checkAuthStatus.rejected, (state, action) => {
  state.isLoading = false;
  state.error = action.payload;
  state.isAuthenticated = false;
  state.user = null;
  state.token = null;
})
  .addCase(deleteUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload.message;
        // If the deleted user is the currently logged-in user, log them out
        if (state.user && state.user._id === action.meta.arg) {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message || 'Failed to delete user';
        state.success = false;
      }).addCase(reactivateUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(reactivateUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload.message;
        // If the reactivated user is the currently logged-in user, update their active status
        if (state.user && state.user._id === action.meta.arg) {
          state.user.isActive = true;
        }
      })
      .addCase(reactivateUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message || 'Failed to reactivate user';
        state.success = false;
      });


},});

export const { 
  clearError, 
  clearMessage, 
  resetAuthState, 
  setUserFromStorage,
  
} = authSlice.actions;

// Selectors
export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsLoading = (state) => state.auth.isLoading;
export const selectError = (state) => state.auth.error;
export const selectSuccess = (state) => state.auth.success;
export const selectMessage = (state) => state.auth.message;
export const selectToken = (state) => state.auth.token;

// Memoized selectors
export const selectWishlist = (state) => state.auth.user?.wishlist || [];
export const selectAddresses = (state) => state.auth.user?.addresses || [];
export const selectDefaultAddress = createSelector(
  [selectAddresses],
  (addresses) => addresses.find((addr) => addr.isDefault) || addresses[0]
);
export const selectIsInWishlist = createSelector(
  [selectWishlist, (state, productId) => productId],
  (wishlist, productId) => wishlist.some((item) => item._id === productId)
);

export const selectPaymentCards = (state) => {
  // Try to get from user first, then from direct state
  return state.auth.user?.paymentCards || state.auth.paymentCards || [];
};
export const selectAuthLoading = (state) => state.auth.isLoading || false;
export const selectDefaultPaymentCard = createSelector(
  [selectPaymentCards],
  (paymentCards) => {
    if (!paymentCards || paymentCards.length === 0) return null;
    return paymentCards.find(card => card.isDefault === true) || paymentCards[0];
  }
);

export default authSlice.reducer;