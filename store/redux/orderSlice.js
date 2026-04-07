// store/redux/orderSlice.js - Public-facing version
import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";
import OrderService from "../services/OrderService";

// Update the error handler to be more specific
const handleAsyncError = (error) => {
  console.error("Order API Error:", error);

  // Check for network errors first
  if (!error.response) {
    if (error.message === "Network Error") {
      return "Network error. Please check your internet connection.";
    }
    if (error.message?.includes('timeout')) {
      return "Request timeout. Please try again.";
    }
    return error.message || "Server is not responding. Please try again later.";
  }

  const { status, data } = error.response;
  
  console.error("Order API Error Details:", {
    status,
    data,
    errorMessage: error.message
  });

  // Try to extract the error message from various response formats
  let errorMessage = error.message || "An unexpected error occurred.";
  
  if (data) {
    if (data.message) errorMessage = data.message;
    else if (data.error) errorMessage = data.error;
    else if (typeof data === 'string') errorMessage = data;
    else if (data.errors && data.errors.length > 0) {
      const firstError = data.errors[0];
      errorMessage = firstError.msg || firstError.message || JSON.stringify(firstError);
    } else if (typeof data === 'object') {
      errorMessage = JSON.stringify(data);
    }
  }

  // Provide user-friendly messages
  switch (status) {
    case 400:
      return errorMessage || "Invalid request data.";
    case 401:
      return "Please login to continue.";
    case 403:
      return "You don't have permission to perform this action.";
    case 404:
      return errorMessage || "Order not found.";
    case 409:
      return errorMessage || "Order conflict occurred.";
    case 422:
      return errorMessage || "Validation error.";
    case 429:
      return "Too many requests. Please try again later.";
    case 500:
      return errorMessage || "Server error. Please try again later.";
    case 502:
    case 503:
    case 504:
      return "Service temporarily unavailable. Please try again later.";
    default:
      return errorMessage || `Error (${status})`;
  }
};

export const createPaymentIntent = createAsyncThunk(
  'orders/createPaymentIntent',
  async ({ orderData, paymentMethod = 'stripe', options = {} }, { rejectWithValue }) => {
    try {
      console.log('🔄 Creating payment intent with:', { 
        orderData: {
          total: orderData?.total,
          itemsCount: orderData?.items?.length,
          hasShippingAddress: !!orderData?.shippingAddress
        },
        paymentMethod,
        options: {
          useSavedCard: options?.useSavedCard,
          hasSavedPaymentMethodId: !!options?.savedPaymentMethodId
        }
      });
      
      // Pass options to the service
      const response = await OrderService.createPaymentIntent(orderData, paymentMethod, options);
      
      console.log('✅ Payment intent service response:', {
        success: response?.success,
        hasClientSecret: !!response?.clientSecret || !!response?.paymentData?.clientSecret,
        paymentIntentId: response?.paymentIntentId || response?.paymentData?.paymentIntentId,
        status: response?.status
      });
      
      if (!response) {
        console.error('❌ No response from OrderService');
        throw new Error('No response from payment service');
      }
      
      if (response.success === false) {
        console.error('❌ OrderService returned failure:', response);
        throw new Error(response.error || response.message || 'Payment intent creation failed');
      }
      
      // Get client secret from multiple possible locations
      const clientSecret = response.clientSecret || 
                          response.paymentData?.clientSecret || 
                          response.paymentIntent?.clientSecret;
      
      const paymentIntentId = response.paymentIntentId || 
                            response.paymentData?.paymentIntentId || 
                            response.paymentIntent?.id;
      
      // For saved cards, client secret might not be required
      if (!clientSecret && !options.useSavedCard) {
        console.log('❌ No clientSecret in response for new card:', response);
        throw new Error('Payment intent created but no client secret received');
      }
      
      if (!paymentIntentId) {
        console.log('❌ No paymentIntentId in response:', response);
        throw new Error('Payment intent created but no ID received');
      }
      
      console.log('🎉 Payment intent created successfully:', {
        paymentIntentId,
        hasClientSecret: !!clientSecret,
        useSavedCard: options.useSavedCard
      });
      
      return {
        clientSecret: clientSecret,
        paymentIntentId: paymentIntentId,
        amount: response.paymentData?.amount || response.amount || orderData?.total * 100,
        currency: response.paymentData?.currency || response.currency || 'usd',
        status: response.status || response.paymentIntent?.status || 'requires_payment_method',
        paymentData: response.paymentData,
        useSavedCard: options.useSavedCard
      };
      
    } catch (error) {
      console.error('❌ createPaymentIntent error:', error);
      return rejectWithValue(error.message || 'Failed to create payment intent');
    }
  }
);

// Create Order (Public)

// In orderSlice.js 
export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await OrderService.createOrder(orderData);
      
      console.log('📦 createOrder thunk - response from service:', response);
      
      // response should already be response.data from OrderService
      // Make sure it has the expected structure
      if (!response || !response.success) {
        console.error('❌ Invalid response structure:', response);
        throw new Error(response?.message || 'Order creation failed');
      }
      
      return response; // This becomes action.payload in the reducer
      
    } catch (error) {
      console.error('❌ createOrder thunk error:', error);
      return rejectWithValue(error.message || 'Order creation failed');
    }
  } 
);

// Confirm Payment (Public)
export const confirmPayment = createAsyncThunk(
  'orders/confirmPayment',
  async ({ orderId, paymentIntentId }, { rejectWithValue }) => {
    try {
      const response = await OrderService.confirmPayment(orderId, paymentIntentId);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Fetch User Orders (Public - User's own orders)
export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async ({ page = 1, limit = 10, forceRefresh = false } = {}, { rejectWithValue }) => {
    try {
      if (forceRefresh) {
        OrderService.invalidateCache('orders_');
      }
      const response = await OrderService.getOrders(page, limit);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Fetch Single Order (Public)
export const fetchOrder = createAsyncThunk(
  'orders/fetchOrder',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await OrderService.getOrder(orderId);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Cancel Order (Public - User cancels their own order)
export const cancelOrder = createAsyncThunk(
  'orders/cancelOrder',
  async ({ orderId, reason }, { rejectWithValue }) => {
    try {
      const response = await OrderService.cancelOrder(orderId, reason);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Search Order by Number (Public)
export const searchOrderByNumber = createAsyncThunk(
  'orders/searchOrderByNumber',
  async (orderNumber, { rejectWithValue }) => {
    try {
      const response = await OrderService.searchOrderByNumber(orderNumber);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Verify Payment (Public)
export const verifyPayment = createAsyncThunk(
  'orders/verifyPayment',
  async ({ paymentIntentId, userId = null }, { rejectWithValue }) => {
    try {
      console.log('🔄 Verifying payment for:', paymentIntentId);
      const response = await OrderService.verifyPayment(paymentIntentId, userId);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Validate Order (Public)
export const validateOrder = createAsyncThunk(
  'orders/validateOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await OrderService.validateOrder(orderData);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Check Payment Status (Public)
export const checkPaymentStatus = createAsyncThunk(
  'orders/checkPaymentStatus',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await OrderService.checkPaymentStatus(orderId);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Handle Payment Failure (Public)
export const handlePaymentFailure = createAsyncThunk(
  'orders/handlePaymentFailure',
  async ({ orderId, paymentIntentId, errorMessage }, { rejectWithValue }) => {
    try {
      const response = await OrderService.handlePaymentFailure(orderId, paymentIntentId, errorMessage);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);



// Initial State with all properties defined
const initialState = {
  orders: [],
  currentOrder: null,
  paymentIntent: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  },
  loading: false,
  creating: false,
  creatingPaymentIntent: false,
  confirmingPayment: false,
  cancelling: false,
  error: null,
  success: false,
  paymentSuccess: false,
  lastUpdated: null,
  verifyingPayment: false,
};

// Order Slice
const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
      state.paymentSuccess = false;
    },
    resetOrder: () => initialState,
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    clearPaymentIntent: (state) => {
      state.paymentIntent = null;
      state.creatingPaymentIntent = false;
      state.error = null;
    },
    clearCache: (state) => {
      OrderService.clearCache();
    },
    refreshOrders: (state) => {
      OrderService.invalidateCache('orders_');
    },
    updateOrderStatusLocally: (state, action) => {
      const { orderId, status } = action.payload;
      
      if (state.currentOrder && state.currentOrder._id === orderId) {
        state.currentOrder.status = status;
      }
      
      const orderIndex = state.orders.findIndex(order => order._id === orderId);
      if (orderIndex !== -1) {
        state.orders[orderIndex].status = status;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Create Payment Intent
      .addCase(createPaymentIntent.pending, (state) => {
        state.creatingPaymentIntent = true;
        state.error = null;
        state.paymentIntent = null;
      })
      .addCase(createPaymentIntent.fulfilled, (state, action) => {
        state.creatingPaymentIntent = false;
        
        state.paymentIntent = {
          paymentIntentId: action.payload.paymentIntentId,
          clientSecret: action.payload.clientSecret,
          amount: action.payload.amount,
          currency: action.payload.currency,
          status: action.payload.status,
          payment_method_types: action.payload.payment_method_types,
          createdAt: Date.now()
        };
        
        console.log('💾 Payment intent stored in state:', {
          hasClientSecret: !!state.paymentIntent?.clientSecret,
          clientSecretPreview: state.paymentIntent?.clientSecret?.substring(0, 20) + '...',
          paymentIntentId: state.paymentIntent?.paymentIntentId
        });
        
        state.error = null;
      })
      .addCase(createPaymentIntent.rejected, (state, action) => {
        state.creatingPaymentIntent = false;
        state.paymentIntent = null;
        state.error = action.payload || 'Failed to create payment intent';
      })
      
      // Create Order
      .addCase(createOrder.fulfilled, (state, action) => {
  state.creating = false;
  state.success = true;
  state.lastUpdated = Date.now();
  state.paymentIntent = null;
  
  // Get the order from the response
  const newOrder = action.payload?.order;
  state.currentOrder = newOrder;
  
  // Fix: Check existence using the nested order object
  const exists = state.orders.find(order => order?._id === newOrder?._id);
  if (!exists && newOrder) {
    state.orders.unshift(newOrder);
    state.pagination.total += 1;
    state.pagination.pages = Math.ceil(state.pagination.total / state.pagination.limit);
  }
})
      .addCase(createOrder.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload;
        state.success = false;
        state.lastUpdated = null;
      })
      
      // Verify Payment
      .addCase(verifyPayment.pending, (state) => {
        state.verifyingPayment = true;
        state.error = null;
      })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.verifyingPayment = false;
        if (action.payload.order) {
          state.currentOrder = action.payload.order;
        }
        state.lastUpdated = Date.now();
        state.success = true;
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.verifyingPayment = false;
        state.error = action.payload;
      })
      
      // Confirm Payment
      .addCase(confirmPayment.pending, (state) => {
        state.confirmingPayment = true;
        state.error = null;
        state.paymentSuccess = false;
      })
      .addCase(confirmPayment.fulfilled, (state, action) => {
        state.confirmingPayment = false;
        state.paymentSuccess = true;
        state.lastUpdated = Date.now();
        
        if (state.currentOrder && state.currentOrder._id === action.payload.order._id) {
          state.currentOrder = action.payload.order;
        }
        
        const orderIndex = state.orders.findIndex(order => order._id === action.payload.order._id);
        if (orderIndex !== -1) {
          state.orders[orderIndex] = action.payload.order;
        }
      })
      .addCase(confirmPayment.rejected, (state, action) => {
        state.confirmingPayment = false;
        state.error = action.payload;
        state.paymentSuccess = false;
      })
      
      // Fetch Orders (User's own orders)
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload?.orders;
        state.pagination = action.payload.pagination;
        state.lastUpdated = Date.now();
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Single Order
      .addCase(fetchOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload.order;
        state.lastUpdated = Date.now();
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Cancel Order
      .addCase(cancelOrder.pending, (state) => {
        state.cancelling = true;
        state.error = null;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.cancelling = false;
        state.lastUpdated = Date.now();
        
        OrderService.invalidateCache('orders_');
        
        if (state.currentOrder && state.currentOrder._id === action.payload.order._id) {
          state.currentOrder = action.payload.order;
        }
        
        const orderIndex = state.orders.findIndex(order => order._id === action.payload.order._id);
        if (orderIndex !== -1) {
          state.orders[orderIndex] = action.payload.order;
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.cancelling = false;
        state.error = action.payload;
      })
      
      // Search Order by Number
      .addCase(searchOrderByNumber.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchOrderByNumber.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload.order || null;
        state.lastUpdated = Date.now();
      })
      .addCase(searchOrderByNumber.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

// =============== SELECTORS ===============
export const selectOrderState = (state) => {
  return state?.orders || initialState;
};

export const selectPaymentIntent = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.paymentIntent || null;
};

export const selectPaymentIntentLoading = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.creatingPaymentIntent || false;
};

export const selectPaymentClientSecret = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.paymentIntent?.clientSecret || null;
};

export const selectPaymentIntentId = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.paymentIntent?.paymentIntentId || null;
};

export const selectPaymentIntentData = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.paymentIntent || null;
};

export const selectHasPaymentIntent = createSelector(
  [selectPaymentIntent],
  (paymentIntent) => {
    return !!paymentIntent && !!paymentIntent.clientSecret;
  }
);

export const selectIsPaymentIntentValid = createSelector(
  [selectPaymentIntent],
  (paymentIntent) => {
    if (!paymentIntent || !paymentIntent.createdAt) return false;
    
    const THIRTY_MINUTES = 30 * 60 * 1000;
    const isValid = Date.now() - paymentIntent.createdAt < THIRTY_MINUTES;
    
    if (!isValid) {
      console.log('Payment intent expired, created at:', new Date(paymentIntent.createdAt).toLocaleString());
    }
    
    return isValid;
  }
);

export const selectOrders = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.orders || [];
};

export const selectCurrentOrder = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.currentOrder || null;
};

export const selectOrderPagination = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.pagination || {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  };
};

export const selectOrderLoading = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.loading || false;
};

export const selectOrderCreating = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.creating || false;
};

export const selectPaymentConfirming = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.confirmingPayment || false;
};

export const selectOrderCancelling = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.cancelling || false;
};

export const selectOrderError = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.error || null;
};

export const selectOrderSuccess = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.success || false;
};

export const selectPaymentSuccess = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.paymentSuccess || false;
};

export const selectOrderLastUpdated = (state) => {
  const orderState = selectOrderState(state);
  return orderState?.lastUpdated || null;
};

export const selectOrderById = createSelector(
  [selectOrders, (_, orderId) => orderId],
  (orders, orderId) => orders.find(order => order._id === orderId)
);

export const selectOrdersByStatus = createSelector(
  [selectOrders, (_, status) => status],
  (orders, status) => orders.filter(order => order.status === status)
);

export const selectRecentOrders = createSelector(
  [selectOrders],
  (orders) => orders.slice(0, 5)
);

export const selectOrderStats = createSelector(
  [selectOrders],
  (orders) => {
    const stats = {
      total: orders.length,
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      refunded: 0,
      totalRevenue: 0
    };

    orders.forEach(order => {
      if (order.status) {
        stats[order.status] = (stats[order.status] || 0) + 1;
      }
      if (!['cancelled', 'refunded'].includes(order.status)) {
        stats.totalRevenue += order.total || 0;
      }
    });

    return stats;
  }
);

export const selectOrderStatusCounts = createSelector(
  [selectOrders],
  (orders) => {
    return orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});
  }
);

export const selectIsOrderStale = createSelector(
  [selectOrderLastUpdated],
  (lastUpdated) => {
    if (!lastUpdated) return true;
    const FIVE_MINUTES = 5 * 60 * 1000;
    return Date.now() - lastUpdated > FIVE_MINUTES;
  }
);

// Export actions
export const { 
  clearError, 
  clearSuccess, 
  resetOrder, 
  setCurrentOrder, 
  clearCurrentOrder,
  clearPaymentIntent,
  clearCache,
  refreshOrders,
  updateOrderStatusLocally
} = orderSlice.actions;

export default orderSlice.reducer;