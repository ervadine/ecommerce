import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import CompanyService from "../services/CompanyService";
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

  return "An unknown error occurred";
};

// Public/User-facing Async Thunks (Read-only)
export const fetchCompany = createAsyncThunk(
  'company/fetchCompany',
  async (_, { rejectWithValue }) => {
    try {
      const response = await CompanyService.getCompany();
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const fetchTaxRate = createAsyncThunk(
  'company/fetchTaxRate',
  async (_, { rejectWithValue }) => {
    try {
      const response = await CompanyService.getTaxRate(); 
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const fetchPolicies = createAsyncThunk(
  'company/fetchPolicies',
  async (_, { rejectWithValue }) => {
    try {
      const response = await CompanyService.getPolicies();
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

export const fetchContactInfo = createAsyncThunk(
  'company/fetchContactInfo',
  async (_, { rejectWithValue }) => {
    try {
      const response = await CompanyService.getContactInfo();
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Visitor tracking (public-facing)
export const trackVisitor = createAsyncThunk(
  'company/trackVisitor',
  async (visitorData, { rejectWithValue }) => {
    try {
      const response = await CompanyService.trackVisitor(visitorData);
      return response;
    } catch (error) {
      return rejectWithValue(handleAsyncError(error));
    }
  }
);

// Initial State
const initialState = {
  company: null,
  policies: null,
  contactInfo: null,
  taxSettings: null,
  analytics: {
    stats: null,
    recentVisitors: [],
    demographics: null,
    activity: null,
    loading: {
      stats: false,
      recent: false,
      demographics: false,
      activity: false,
      export: false
    },
    error: null,
    pagination: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0
    }
  },
  loading: false,
  tracking: false,
  error: null,
  success: false,
  lastUpdated: null
};

// Company Slice
const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.analytics.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    resetCompany: () => initialState,
    resetAnalytics: (state) => {
      state.analytics = initialState.analytics;
    },
    clearRecentVisitors: (state) => {
      state.analytics.recentVisitors = [];
      state.analytics.pagination = initialState.analytics.pagination;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Company
      .addCase(fetchCompany.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompany.fulfilled, (state, action) => {
        state.loading = false;
        state.company = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Policies
      .addCase(fetchPolicies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPolicies.fulfilled, (state, action) => {
        state.loading = false;
        state.policies = action.payload.data;
      })
      .addCase(fetchPolicies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Contact Info
      .addCase(fetchContactInfo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchContactInfo.fulfilled, (state, action) => {
        state.loading = false;
        state.contactInfo = action.payload.data;
      })
      .addCase(fetchContactInfo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Track Visitor
      .addCase(trackVisitor.pending, (state) => {
        state.tracking = true;
        state.analytics.error = null;
      })
      .addCase(trackVisitor.fulfilled, (state) => {
        state.tracking = false;
      })
      .addCase(trackVisitor.rejected, (state, action) => {
        state.tracking = false;
        state.analytics.error = action.payload;
      })
      
      // Fetch Tax Rate
      .addCase(fetchTaxRate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTaxRate.fulfilled, (state, action) => {
        state.loading = false;
        state.taxSettings = action.payload;
      })
      .addCase(fetchTaxRate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

// Selectors
export const selectCompany = (state) => state.company.company;
export const selectPolicies = (state) => state.company.policies;
export const selectContactInfo = (state) => state.company.contactInfo;
export const selectCompanyLoading = (state) => state.company.loading;
export const selectCompanyError = (state) => state.company.error;
export const selectCompanySuccess = (state) => state.company.success;
export const selectCompanyLastUpdated = (state) => state.company.lastUpdated;

// Analytics Selectors
export const selectVisitorStats = (state) => state.company.analytics.stats;
export const selectRecentVisitors = (state) => state.company.analytics.recentVisitors;
export const selectVisitorDemographics = (state) => state.company.analytics.demographics;
export const selectVisitorActivity = (state) => state.company.analytics.activity;
export const selectAnalyticsSettings = (state) => state.company.company?.analyticsSettings;
export const selectAnalyticsLoading = (state) => state.company.analytics.loading;
export const selectAnalyticsError = (state) => state.company.analytics.error;
export const selectAnalyticsPagination = (state) => state.company.analytics.pagination;
export const selectTrackingVisitor = (state) => state.company.tracking;

// Memoized selectors
export const selectCompanyName = createSelector(
  [selectCompany],
  (company) => company?.name || ''
);

export const selectCompanyLogo = createSelector(
  [selectCompany],
  (company) => company?.logo || ''
);

export const selectCompanyEmail = createSelector(
  [selectCompany],
  (company) => company?.email || ''
);

export const selectCompanyPhone = createSelector(
  [selectCompany],
  (company) => company?.phone || ''
);

export const selectCompanyAddress = createSelector(
  [selectCompany],
  (company) => company?.address || {}
);

export const selectCompanySocialMedia = createSelector(
  [selectCompany],
  (company) => company?.socialMedia || {}
);

export const selectCompanyBusinessHours = createSelector(
  [selectCompany],
  (company) => company?.businessHours || {}
);

export const selectCompanyCurrency = createSelector(
  [selectCompany],
  (company) => company?.currency || 'USD'
);

export const selectCompanyTaxSettings = createSelector(
  [selectCompany],
  (company) => company?.taxSettings || {}
);

export const selectAnalyticsSettingsFormatted = createSelector(
  [selectAnalyticsSettings],
  (settings) => settings || {
    trackVisitors: true,
    storeIpAddress: true,
    anonymizeIp: false,
    retentionDays: 90
  }
);

export const selectFormattedAddress = createSelector(
  [selectCompanyAddress],
  (address) => {
    if (!address) return '';
    const parts = [
      address.street,
      address.city,
      address.state,
      address.zipCode,
      address.country
    ].filter(Boolean);
    return parts.join(', ');
  }
);

export const selectIsCompanyConfigured = createSelector(
  [selectCompany],
  (company) => !!company && company.isActive !== false
);

export const selectTotalVisitors = createSelector(
  [selectVisitorStats],
  (stats) => stats?.totalVisits || 0
);

export const selectUniqueVisitors = createSelector(
  [selectVisitorStats],
  (stats) => stats?.uniqueVisitors || 0
);

export const selectAverageDuration = createSelector(
  [selectVisitorStats],
  (stats) => stats?.averageDuration || 0
);

export const selectVisitorByCountry = createSelector(
  [selectVisitorStats],
  (stats) => stats?.byCountry || {}
);

export const selectVisitorByDevice = createSelector(
  [selectVisitorStats],
  (stats) => stats?.byDevice || {}
);

export const selectVisitsByDate = createSelector(
  [selectVisitorStats],
  (stats) => stats?.visitsByDate || {}
);

export const selectIsAnalyticsEnabled = createSelector(
  [selectAnalyticsSettings],
  (settings) => settings?.trackVisitors !== false
);

export const selectTaxRate = (state) => state.company?.taxSettings?.taxSettings?.taxRate || 0;
export const selectTaxLoading = (state) => state.company.loading;
export const selectCompanyDescription = createSelector(
  [selectCompany],
  (company) => company?.description || ''
);

// Export actions
export const { 
  clearError, 
  clearSuccess, 
  resetCompany,
  resetAnalytics,
  clearRecentVisitors
} = companySlice.actions;

export default companySlice.reducer;