// store/redux/reviewSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import ReviewService from "../services/ReviewService";
import { createSelector } from "@reduxjs/toolkit";

const handleAsyncError = (error) => {
  console.log("Full error object:", error);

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

// Async Thunks
export const fetchProductReviews = createAsyncThunk(
  'review/fetchProductReviews',
  async ({ productId, params = {} }, { rejectWithValue }) => {
    try {
      const response = await ReviewService.getProductReviews(productId, params);
      console.log('📦 Raw API response:', response);
      return { productId, ...response };
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const fetchReview = createAsyncThunk(
  'review/fetchReview',
  async (reviewId, { rejectWithValue }) => {
    try {
      const response = await ReviewService.getReview(reviewId);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const createReview = createAsyncThunk(
  'review/createReview',
  async ({ productId, reviewData }, { rejectWithValue }) => {
    try {
      const response = await ReviewService.createReview(productId, reviewData);
      console.log('✅ Review created:', response);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const updateReview = createAsyncThunk(
  'review/updateReview',
  async ({ reviewId, reviewData }, { rejectWithValue }) => {
    try {
      const response = await ReviewService.updateReview(reviewId, reviewData);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const deleteReview = createAsyncThunk(
  'review/deleteReview',
  async (reviewId, { rejectWithValue }) => {
    try {
      const response = await ReviewService.deleteReview(reviewId);
      return { reviewId, ...response };
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const markHelpful = createAsyncThunk(
  'review/markHelpful',
  async (reviewId, { rejectWithValue }) => {
    try {
      const response = await ReviewService.markHelpful(reviewId);
      return { reviewId, ...response };
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const fetchUserReviews = createAsyncThunk(
  'review/fetchUserReviews',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await ReviewService.getUserReviews(params);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Initial State
const initialState = {
  productReviews: {}, // { productId: { reviews: [], pagination: {} } }
  userReviews: {
    reviews: [],
    currentPage: 1,
    totalPages: 0,
    totalReviews: 0
  },
  currentReview: null,
  loading: false,
  creating: false,
  updating: false,
  deleting: false,
  markingHelpful: false,
  error: null,
  success: false
};

// Review Slice
const reviewSlice = createSlice({
  name: 'review',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    resetReview: () => initialState,
    clearCurrentReview: (state) => {
      state.currentReview = null;
    },
    clearProductReviews: (state, action) => {
      const { productId } = action.payload;
      if (productId && state.productReviews[productId]) {
        delete state.productReviews[productId];
      }
    },
    addHelpfulVote: (state, action) => {
      const reviewId = action.payload;
      
      Object.keys(state.productReviews).forEach(productId => {
        const productReview = state.productReviews[productId];
        if (productReview && productReview.reviews) {
          const reviewIndex = productReview.reviews.findIndex(review => review._id === reviewId);
          if (reviewIndex !== -1) {
            const review = productReview.reviews[reviewIndex];
            if (!review.helpful?.voters?.includes(reviewId)) {
              review.helpful = review.helpful || { votes: 0, voters: [] };
              review.helpful.votes += 1;
              review.helpful.voters = [...(review.helpful.voters || []), reviewId];
            }
          }
        }
      });
      
      const userReviewIndex = state.userReviews.reviews.findIndex(review => review._id === reviewId);
      if (userReviewIndex !== -1) {
        const review = state.userReviews.reviews[userReviewIndex];
        if (!review.helpful?.voters?.includes(reviewId)) {
          review.helpful = review.helpful || { votes: 0, voters: [] };
          review.helpful.votes += 1;
          review.helpful.voters = [...(review.helpful.voters || []), reviewId];
        }
      }
      
      if (state.currentReview && state.currentReview._id === reviewId) {
        if (!state.currentReview.helpful?.voters?.includes(reviewId)) {
          state.currentReview.helpful = state.currentReview.helpful || { votes: 0, voters: [] };
          state.currentReview.helpful.votes += 1;
          state.currentReview.helpful.voters = [...(state.currentReview.helpful.voters || []), reviewId];
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Product Reviews
      .addCase(fetchProductReviews.pending, (state, action) => {
        const { productId } = action.meta.arg;
        if (!state.productReviews[productId]) {
          state.productReviews[productId] = { reviews: [], pagination: {}, loading: true };
        } else {
          state.productReviews[productId].loading = true;
        }
        state.error = null;
      })
      .addCase(fetchProductReviews.fulfilled, (state, action) => {
        const { productId, reviews, currentPage, totalPages, totalReviews, hasNext, hasPrev } = action.payload;
        
        // FIXED: Make sure we're storing the reviews correctly
        state.productReviews[productId] = {
          reviews: reviews || [],
          pagination: {
            currentPage: currentPage || 1,
            totalPages: totalPages || 0,
            totalReviews: totalReviews || 0,
            hasNext: hasNext || false,
            hasPrev: hasPrev || false
          },
          loading: false
        };
        console.log('✅ Reviews stored in Redux:', JSON.stringify(state.productReviews[productId], null, 2));
      })
      .addCase(fetchProductReviews.rejected, (state, action) => {
        const { productId } = action.meta.arg;
        if (state.productReviews[productId]) {
          state.productReviews[productId].loading = false;
          state.productReviews[productId].error = action.payload;
        }
        state.error = action.payload;
      })
      
      // Create Review
      .addCase(createReview.pending, (state) => {
        state.creating = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.creating = false;
        state.success = true;
        
        const newReview = action.payload;
        const productId = newReview.product;
        
        // Add to product reviews if they exist
        if (state.productReviews[productId]) {
          state.productReviews[productId].reviews = [newReview, ...(state.productReviews[productId].reviews || [])];
          state.productReviews[productId].pagination.totalReviews += 1;
          console.log('✅ Review added to state:', state.productReviews[productId]);
        }
        
        // Add to user reviews
        state.userReviews.reviews = [newReview, ...state.userReviews.reviews];
        state.userReviews.totalReviews += 1;
      })
      .addCase(createReview.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload;
        state.success = false;
        console.error('❌ Create review rejected:', action.payload);
      })
      
      // Update Review
      .addCase(updateReview.pending, (state) => {
        state.updating = true;
        state.error = null;
      })
      .addCase(updateReview.fulfilled, (state, action) => {
        state.updating = false;
        state.success = true;
        
        const updatedReview = action.payload;
        const productId = updatedReview.product;
        
        if (state.productReviews[productId]) {
          const reviewIndex = state.productReviews[productId].reviews.findIndex(
            review => review._id === updatedReview._id
          );
          if (reviewIndex !== -1) {
            state.productReviews[productId].reviews[reviewIndex] = updatedReview;
          }
        }
        
        const userReviewIndex = state.userReviews.reviews.findIndex(
          review => review._id === updatedReview._id
        );
        if (userReviewIndex !== -1) {
          state.userReviews.reviews[userReviewIndex] = updatedReview;
        }
        
        if (state.currentReview && state.currentReview._id === updatedReview._id) {
          state.currentReview = updatedReview;
        }
      })
      .addCase(updateReview.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload;
      })
      
      // Delete Review
      .addCase(deleteReview.pending, (state) => {
        state.deleting = true;
        state.error = null;
      })
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.deleting = false;
        state.success = true;
        const { reviewId } = action.payload;
        
        Object.keys(state.productReviews).forEach(productId => {
          const productReview = state.productReviews[productId];
          if (productReview && productReview.reviews) {
            productReview.reviews = productReview.reviews.filter(review => review._id !== reviewId);
            productReview.pagination.totalReviews = Math.max(0, productReview.pagination.totalReviews - 1);
          }
        });
        
        state.userReviews.reviews = state.userReviews.reviews.filter(review => review._id !== reviewId);
        state.userReviews.totalReviews = Math.max(0, state.userReviews.totalReviews - 1);
        
        if (state.currentReview && state.currentReview._id === reviewId) {
          state.currentReview = null;
        }
      })
      .addCase(deleteReview.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload;
      })
      
      // Mark Helpful
      .addCase(markHelpful.pending, (state) => {
        state.markingHelpful = true;
      })
      .addCase(markHelpful.fulfilled, (state, action) => {
        state.markingHelpful = false;
        // Update helpful count in the UI
        const { reviewId, helpfulVotes } = action.payload;
        
        Object.keys(state.productReviews).forEach(productId => {
          const productReview = state.productReviews[productId];
          if (productReview && productReview.reviews) {
            const review = productReview.reviews.find(r => r._id === reviewId);
            if (review) {
              if (!review.helpful) review.helpful = {};
              review.helpful.votes = helpfulVotes;
            }
          }
        });
      })
      .addCase(markHelpful.rejected, (state) => {
        state.markingHelpful = false;
      });
  }
});

// store/redux/reviewSlice.js

// ... (keep all your thunks and initial state the same)

// FIXED: Create base selectors that return primitive values or existing references
const selectProductReviewsState = (state, productId) => {
  if (!productId) return null;
  return state.review?.productReviews?.[productId] || null;
};

// FIXED: Selector that returns the actual reviews array reference if it exists
const selectProductReviewsArray = createSelector(
  [selectProductReviewsState],
  (productReviewData) => {
    // Return the actual array reference, not a new array
    return productReviewData?.reviews || [];
  }
);

// FIXED: Selector for pagination that returns the actual object reference
const selectProductPagination = createSelector(
  [selectProductReviewsState],
  (productReviewData) => {
    // Return the actual pagination object reference
    return productReviewData?.pagination || {
      currentPage: 1,
      totalPages: 0,
      totalReviews: 0,
      hasNext: false,
      hasPrev: false
    };
  }
);

// FIXED: Loading state selector
export const selectProductReviewsLoading = createSelector(
  [selectProductReviewsState],
  (productReviewData) => productReviewData?.loading || false
);

// FIXED: Main product reviews selector that doesn't create new objects unnecessarily
export const selectProductReviews = createSelector(
  [selectProductReviewsArray, selectProductPagination, selectProductReviewsLoading],
  (reviews, pagination, loading) => {
    // This still creates a new object, but only when reviews, pagination, or loading change
    return {
      reviews,
      pagination,
      loading
    };
  }
);

// FIXED: Review stats selector - now properly memoized
export const selectProductReviewStats = createSelector(
  [selectProductReviewsArray], // Use the reviews array directly
  (reviews) => {
    // Calculate stats only when the reviews array reference changes
    const stats = {
      total: reviews.length,
      average: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };

    if (reviews.length > 0) {
      let totalRating = 0;
      reviews.forEach(review => {
        const rating = review.rating || 0;
        stats.distribution[rating] = (stats.distribution[rating] || 0) + 1;
        totalRating += rating;
      });
      
      stats.average = Math.round((totalRating / reviews.length) * 10) / 10;
    }

    return stats;
  }
);

// Keep these simple selectors as they are
export const selectAllProductReviews = (state) => state.review?.productReviews || {};
export const selectUserReviews = (state) => state.review?.userReviews || {
  reviews: [],
  currentPage: 1,
  totalPages: 0,
  totalReviews: 0
};
export const selectCurrentReview = (state) => state.review?.currentReview;
export const selectReviewsLoading = (state) => state.review?.loading || false;
export const selectReviewsCreating = (state) => state.review?.creating || false;
export const selectReviewsUpdating = (state) => state.review?.updating || false;
export const selectReviewsDeleting = (state) => state.review?.deleting || false;
export const selectMarkingHelpful = (state) => state.review?.markingHelpful || false;
export const selectReviewsError = (state) => state.review?.error;
export const selectReviewsSuccess = (state) => state.review?.success || false;

export const selectReviewById = createSelector(
  [selectUserReviews, (state, reviewId) => reviewId],
  (userReviews, reviewId) => userReviews.reviews?.find(review => review._id === reviewId) || null
);

export const selectHasUserReviewed = createSelector(
  [selectUserReviews, (state, productId) => productId],
  (userReviews, productId) => {
    return userReviews.reviews?.some(review => review.product?._id === productId || review.product === productId) || false;
  }
);
export const selectWishlist = (state) => {
  // Try to get wishlist from user object, fallback to empty array
  return state.auth.user?.wishlist || [];
};


 
export const { 
  clearError, 
  clearSuccess, 
  resetReview, 
  clearCurrentReview,
  clearProductReviews,
  addHelpfulVote
} = reviewSlice.actions;

export default reviewSlice.reducer;