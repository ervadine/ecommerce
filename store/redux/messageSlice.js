// slices/messageSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import MessageService from "../services/MessageService";
import { createSelector } from "@reduxjs/toolkit";

const handleAsyncError = (error) => {
  console.log("Message error:", error);

  if (error.response?.data) {
    const data = error.response.data;

    if (data.message) return data.message;
    if (typeof data === "string") return data;
    if (data.error) return data.error;

    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors[0].msg || data.errors[0].message || "Validation error";
    }
  }

  if (error.message) return error.message;
  if (typeof error === "string") return error;
  if (error.code === "NETWORK_ERROR") {
    return "Network error. Please check your internet connection.";
  }

 return error?.error?.message;
};

// Public/User-facing Async Thunks
export const sendMessage = createAsyncThunk(
  'messages/sendMessage',
  async (messageData, { rejectWithValue }) => {
    try {
      const response = await MessageService.sendMessage(messageData);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Initial State
const initialState = {
  messages: [],
  currentMessage: null,
  stats: null,
  loading: false,
  sending: false,
  error: null,
  success: false,
  filters: {
    status: 'all',
    category: 'all',
    priority: 'all',
    search: '',
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  pagination: {
    total: 0,
    pages: 0,
    currentPage: 1,
    limit: 20
  }
};

// Message Slice
const messageSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    clearMessageError: (state) => {
      state.error = null;
    },
    clearMessageSuccess: (state) => {
      state.success = false;
    },
    resetMessages: () => initialState,
    setCurrentMessage: (state, action) => {
      state.currentMessage = action.payload;
    },
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearMessageState:(state, action)=> initialState,
  },
  extraReducers: (builder) => {
    builder
      // Send Message
      .addCase(sendMessage.pending, (state) => {
        state.sending = true;
        state.error = null;
        state.success = false;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sending = false;
        state.success = true;
        if (action.payload?.message) {
          state.messages.unshift(action.payload.message);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload;
        state.success = false;
      });
  }
});

// Selectors
export const selectMessages = (state) => state.messages.messages;
export const selectCurrentMessage = (state) => state.messages.currentMessage;
export const selectMessageStats = (state) => state.messages.stats;
export const selectMessageLoading = (state) => state.messages.loading;
export const selectMessageSending = (state) => state.messages.sending;
export const selectMessageError = (state) => state.messages.error;
export const selectMessageSuccess = (state) => state.messages.success;
export const selectMessageFilters = (state) => state.messages.filters;
export const selectMessagePagination = (state) => state.messages.pagination;

// Filtered messages selector
export const selectFilteredMessages = (state) => {
  const { messages, filters } = state.messages;
  const { status, category, priority, search } = filters;
  
  return messages.filter(msg => {
    // Filter by status
    if (status !== 'all' && msg.status !== status) return false;
    
    // Filter by category
    if (category !== 'all' && msg.category !== category) return false;
    
    // Filter by priority
    if (priority !== 'all' && msg.priority !== priority) return false;
    
    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        msg.name?.toLowerCase().includes(searchLower) ||
        msg.email?.toLowerCase().includes(searchLower) ||
        msg.subject?.toLowerCase().includes(searchLower) ||
        msg.message?.toLowerCase().includes(searchLower)
      );
    }
    
    return true;
  });
};

// Stats selectors
export const selectUnreadCount = createSelector(
  [selectMessageStats],
  (stats) => stats?.unreadCount || 0
);

export const selectResponseRate = createSelector(
  [selectMessageStats],
  (stats) => stats?.summary?.responseRate || 0
);

export const selectMessagesByCategory = createSelector(
  [selectMessageStats],
  (stats) => stats?.categoriesStats || []
);

export const selectRecentMessageStats = createSelector(
  [selectMessageStats],
  (stats) => stats?.recentStats || []
);

// Export actions
export const {
  clearMessageError,
  clearMessageSuccess,
  resetMessages,
  setCurrentMessage,
  updateFilters,
  resetFilters,
  clearMessageState
} = messageSlice.actions;

export default messageSlice.reducer;