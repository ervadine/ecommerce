import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import ProductService from "../services/ProductService";
import { createSelector } from "@reduxjs/toolkit";

// Public/User-facing Async Thunks
export const getAllProducts = createAsyncThunk(
  'products/getAllProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await ProductService.getAllProducts(params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getProduct = createAsyncThunk(
  'products/getProduct',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await ProductService.getProduct(productId);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getFeaturedProducts = createAsyncThunk(
  'products/getFeaturedProducts',
  async (limit = 8, { rejectWithValue }) => {
    try {
      const response = await ProductService.getFeaturedProducts(limit);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getFeaturedProductsBySex = createAsyncThunk(
  'products/getFeaturedProductsBySex',
  async ({ sex, limit = 8 }, { rejectWithValue }) => {
    try {
      const response = await ProductService.getFeaturedProductsBySex(sex, limit);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchByColor = createAsyncThunk(
  'products/searchByColor',
  async ({ color, params = {} }, { rejectWithValue }) => {
    try {
      const response = await ProductService.searchByColor(color, params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getAvailableColors = createAsyncThunk(
  'products/getAvailableColors',
  async (category = null, { rejectWithValue }) => {
    try {
      const response = await ProductService.getAvailableColors(category);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getProductsByMultipleColors = createAsyncThunk(
  'products/getProductsByMultipleColors',
  async ({ colors, params = {} }, { rejectWithValue }) => {
    try {
      const response = await ProductService.getProductsByMultipleColors(colors, params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getRelatedProducts = createAsyncThunk(
  'products/getRelatedProducts',
  async ({ id, limit = 4 }, { rejectWithValue }) => {
    try {
      const response = await ProductService.getRelatedProducts(id, limit);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const validateProductId = createAsyncThunk(
  'products/validateProductId',
  async (id, { rejectWithValue }) => {
    try {
      const response = await ProductService.validateProductId(id);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getColorImages = createAsyncThunk(
  'products/getColorImages',
  async ({ id, colorValue }, { rejectWithValue }) => {
    try {
      const response = await ProductService.getColorImages(id, colorValue);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getProductsByIds = createAsyncThunk(
  'products/getProductsByIds',
  async (productIds, { rejectWithValue }) => {
    try {
      const response = await ProductService.getProductsByIds(productIds);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getProductsByBrands = createAsyncThunk(
  'products/getProductsByBrands',
  async ({ brandIds, params = {} }, { rejectWithValue }) => {
    try {
      const response = await ProductService.getProductsByBrands(brandIds, params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getCategoryHierarchy = createAsyncThunk(
  'products/getCategoryHierarchy',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await ProductService.getCategoryHierarchy(params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async (searchParams = {}, { rejectWithValue }) => {
    try {
      const response = await ProductService.searchProducts(searchParams);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getBestSellingProducts = createAsyncThunk(
  'products/getBestSellingProducts',
  async ({ limit = 10, period = 'month' }, { rejectWithValue }) => {
    try {
      const response = await ProductService.getBestSellingProducts(limit, period);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getProductsOnSale = createAsyncThunk(
  'products/getProductsOnSale',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await ProductService.getProductsOnSale(params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getNewArrivals = createAsyncThunk(
  'products/getNewArrivals',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await ProductService.getNewArrivals(params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getProductReviews = createAsyncThunk(
  'products/getProductReviews',
  async ({ productId, params = {} }, { rejectWithValue }) => {
    try {
      const response = await ProductService.getProductReviews(productId, params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addProductReview = createAsyncThunk(
  'products/addProductReview',
  async ({ productId, reviewData }, { rejectWithValue }) => {
    try {
      const response = await ProductService.addProductReview(productId, reviewData);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const compareProducts = createAsyncThunk(
  'products/compareProducts',
  async (productIds, { rejectWithValue }) => {
    try {
      const response = await ProductService.compareProducts(productIds);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  products: [],
  featuredProducts: [],
  featuredProductsBySex: {},
  currentProduct: null,
  availableColors: [],
  colorImages: {},
  categoryHierarchy: [],
  bestSellingProducts: [],
  productsOnSale: [],
  newArrivals: [],
  productReviews: {},
  comparedProducts: [],
  loading: false,
  error: null,
  success: false,
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  },
  filters: {
    category: null,
    brand: null,
    minPrice: null,
    maxPrice: null,
    inStock: false,
    featured: false,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    search: '',
    color: '',
    colors: [],
    hasColors: null,
    sex: null,
    accessoryType: null,
    accessories: []
  },
  filterMetadata: {},
  summary: {
    totalProducts: 0,
    showing: 0,
    priceAnalysis: null
  },
  accessoryInfo: null
};

// Product slice
const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    resetProductState: (state) => {
      return initialState;
    },
    clearColorImages: (state, action) => {
      const { id, colorValue } = action.payload;
      if (id && colorValue) {
        const key = `${id}_${colorValue}`;
        delete state.colorImages[key];
      } else if (id) {
        Object.keys(state.colorImages).forEach(key => {
          if (key.startsWith(`${id}_`)) {
            delete state.colorImages[key];
          }
        });
      } else {
        state.colorImages = {};
      }
    },
    addLocalReview: (state, action) => {
      const { productId, review } = action.payload;
      if (state.currentProduct && state.currentProduct._id === productId) {
        if (!state.currentProduct.reviews) {
          state.currentProduct.reviews = [];
        }
        state.currentProduct.reviews.push(review);
        const totalReviews = state.currentProduct.reviews.length;
        const sumRatings = state.currentProduct.reviews.reduce((sum, r) => sum + r.rating, 0);
        state.currentProduct.ratings = state.currentProduct.ratings || {};
        state.currentProduct.ratings.average = sumRatings / totalReviews;
      }
    },
    updateProductQuantity: (state, action) => {
      const { productId, quantity, variantId } = action.payload;
      const product = state.products.find(p => p._id === productId);
      if (product) {
        if (variantId) {
          const variant = product.variants?.find(v => v._id === variantId);
          if (variant) {
            variant.quantity -= quantity;
          }
        } else {
          product.quantity -= quantity;
        }
      }
    },
    clearProducts: (state) => {
      state.products = [];
      state.pagination = initialState.pagination;
      state.filterMetadata = {};
      state.summary = initialState.summary;
      state.accessoryInfo = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get all products
      .addCase(getAllProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllProducts.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        
        state.products = response.data || response.products || response;
        state.pagination = response.pagination || response.meta || state.pagination;
        
        if (response.filters) {
          state.filterMetadata = response.filters;
        }
        
        if (response.summary) {
          state.summary = response.summary;
        }
        
        if (response.accessoryType) {
          state.filters.accessoryType = response.accessoryType;
          state.accessoryInfo = response.accessoryType;
        }
        
        if (response.accessories) {
          state.filters.accessories = response.accessories;
        }
        
        if (response.category) {
          state.filters.category = response.category._id;
        }
      })
      .addCase(getAllProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get products by brands
      .addCase(getProductsByBrands.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductsByBrands.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        state.products = response.data || response.products || response;
        state.pagination = response.pagination || response.meta || state.pagination;
      })
      .addCase(getProductsByBrands.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get single product
      .addCase(getProduct.pending, (state) => {
        state.loading = true; 
        state.error = null;
      })
      .addCase(getProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload.data || action.payload;
      })
      .addCase(getProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get featured products
      .addCase(getFeaturedProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFeaturedProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.featuredProducts = action.payload.data || action.payload;
      })
      .addCase(getFeaturedProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get featured products by sex
      .addCase(getFeaturedProductsBySex.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFeaturedProductsBySex.fulfilled, (state, action) => {
        state.loading = false;
        const { sex } = action.meta.arg;
        state.featuredProductsBySex[sex] = action.payload.data || action.payload;
      })
      .addCase(getFeaturedProductsBySex.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Search by color
      .addCase(searchByColor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchByColor.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        state.products = response.data || response;
        state.pagination = response.pagination || state.pagination;
      })
      .addCase(searchByColor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get products by multiple colors
      .addCase(getProductsByMultipleColors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductsByMultipleColors.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        state.products = response.data || response;
        state.pagination = response.pagination || state.pagination;
      })
      .addCase(getProductsByMultipleColors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get related products
      .addCase(getRelatedProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRelatedProducts.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentProduct) {
          state.currentProduct.relatedProducts = action.payload.data || action.payload;
        }
      })
      .addCase(getRelatedProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get available colors
      .addCase(getAvailableColors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAvailableColors.fulfilled, (state, action) => {
        state.loading = false;
        state.availableColors = action.payload.data || action.payload;
      })
      .addCase(getAvailableColors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get color images
      .addCase(getColorImages.fulfilled, (state, action) => {
        state.loading = false;
        const { id, colorValue } = action.meta.arg;
        const key = `${id}_${colorValue}`;
        state.colorImages[key] = action.payload.data || action.payload;
      })
      
      // Get products by IDs
      .addCase(getProductsByIds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductsByIds.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data || action.payload;
      })
      .addCase(getProductsByIds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get category hierarchy
      .addCase(getCategoryHierarchy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCategoryHierarchy.fulfilled, (state, action) => {
        state.loading = false;
        state.categoryHierarchy = action.payload.data || action.payload;
      })
      .addCase(getCategoryHierarchy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Search products
      .addCase(searchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.loading = false;
        const response = action.payload;
        state.products = response.data || response;
        state.pagination = response.pagination || state.pagination;
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get best selling products
      .addCase(getBestSellingProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBestSellingProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.bestSellingProducts = action.payload.data || action.payload;
      })
      .addCase(getBestSellingProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get products on sale
      .addCase(getProductsOnSale.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductsOnSale.fulfilled, (state, action) => {
        state.loading = false;
        state.productsOnSale = action.payload.data || action.payload;
      })
      .addCase(getProductsOnSale.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get new arrivals
      .addCase(getNewArrivals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getNewArrivals.fulfilled, (state, action) => {
        state.loading = false;
        state.newArrivals = action.payload.data || action.payload;
      })
      .addCase(getNewArrivals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Get product reviews
      .addCase(getProductReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductReviews.fulfilled, (state, action) => {
        state.loading = false;
        const { productId } = action.meta.arg;
        state.productReviews[productId] = action.payload.data || action.payload;
      })
      .addCase(getProductReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Add product review
      .addCase(addProductReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addProductReview.fulfilled, (state, action) => {
        state.loading = false;
        const { productId } = action.meta.arg;
        const newReview = action.payload.data || action.payload;
        
        if (state.productReviews[productId]) {
          state.productReviews[productId].push(newReview);
        }
        
        if (state.currentProduct && state.currentProduct._id === productId) {
          if (!state.currentProduct.reviews) {
            state.currentProduct.reviews = [];
          }
          state.currentProduct.reviews.push(newReview);
        }
      })
      .addCase(addProductReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Compare products
      .addCase(compareProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(compareProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.comparedProducts = action.payload.data || action.payload;
      })
      .addCase(compareProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
  }
});

// Export actions
export const {
  clearError,
  clearSuccess,
  clearCurrentProduct,
  setFilters,
  clearFilters,
  resetProductState,
  clearColorImages,
  addLocalReview,
  updateProductQuantity,
  clearProducts
} = productSlice.actions;

// Selectors
export const selectProducts = (state) => state.products.products;
export const selectFeaturedProducts = (state) => state.products.featuredProducts;
export const selectFeaturedProductsBySex = (state, sex) => 
  state.products.featuredProductsBySex[sex];
export const selectCurrentProduct = (state) => state.products.currentProduct;
export const selectAvailableColors = (state) => state.products.availableColors;
export const selectCategoryHierarchy = (state) => state.products.categoryHierarchy;
export const selectBestSellingProducts = (state) => state.products.bestSellingProducts;
export const selectProductsOnSale = (state) => state.products.productsOnSale;
export const selectNewArrivals = (state) => state.products.newArrivals;
export const selectProductReviews = (state, productId) => 
  state.products.productReviews[productId];
export const selectComparedProducts = (state) => state.products.comparedProducts;
export const selectColorImages = (state, id, colorValue) => 
  state.products.colorImages[`${id}_${colorValue}`];
export const selectLoading = (state) => state.products.loading;
export const selectError = (state) => state.products.error;
export const selectSuccess = (state) => state.products.success;
export const selectPagination = (state) => state.products.pagination;
export const selectFilters = (state) => state.products.filters;
export const selectFilterMetadata = (state) => state.products.filterMetadata;
export const selectSummary = (state) => state.products.summary;
export const selectAccessoryInfo = (state) => state.products.accessoryInfo;

// Additional selectors
export const selectProductsBySex = createSelector(
  [selectProducts, (state, sex) => sex],
  (products, sex) => {
    if (!sex) return products;
    return products.filter(product => product.sex === sex || product.sex === 'unisex');
  }
);

export const selectProductsByCategory = createSelector(
  [selectProducts, (state, categoryId) => categoryId],
  (products, categoryId) => {
    if (!categoryId) return products;
    return products.filter(product => product.category?._id === categoryId);
  }
);

export const selectProductsByBrand = createSelector(
  [selectProducts, (state, brandId) => brandId],
  (products, brandId) => {
    if (!brandId) return products;
    return products.filter(product => product.brand?._id === brandId);
  }
);

export const selectProductsInStock = createSelector(
  [selectProducts],
  (products) => products.filter(product => 
    product.quantity > 0 || 
    (product.variants && product.variants.some(variant => variant.quantity > 0))
  )
);

export const selectProductsOnSaleFromList = createSelector(
  [selectProducts],
  (products) => products.filter(product => 
    product.comparePrice && product.comparePrice > product.price
  )
);

export const selectProductsByPriceRange = createSelector(
  [selectProducts, (state, minPrice, maxPrice) => ({ minPrice, maxPrice })],
  (products, { minPrice, maxPrice }) => products.filter(product => {
    const price = product.price;
    return (!minPrice || price >= minPrice) && (!maxPrice || price <= maxPrice);
  })
);

export const selectProductsByColor = createSelector(
  [selectProducts, (state, color) => color],
  (products, color) => {
    if (!color) return products;
    return products.filter(product => {
      return (
        product.colors?.availableColors?.some(c => 
          c.name?.toLowerCase().includes(color.toLowerCase()) ||
          c.value?.toLowerCase().includes(color.toLowerCase())
        ) ||
        product.variants?.some(variant => 
          variant.color?.name?.toLowerCase().includes(color.toLowerCase()) ||
          variant.color?.value?.toLowerCase().includes(color.toLowerCase())
        )
      );
    });
  }
);

export const selectProductsBySearch = createSelector(
  [selectProducts, (state, searchTerm) => searchTerm],
  (products, searchTerm) => {
    if (!searchTerm) return products;
    const term = searchTerm.toLowerCase();
    return products.filter(product =>
      product.name?.toLowerCase().includes(term) ||
      product.description?.toLowerCase().includes(term) ||
      product.shortDescription?.toLowerCase().includes(term) ||
      product.tags?.some(tag => tag.toLowerCase().includes(term)) ||
      product.category?.name?.toLowerCase().includes(term) ||
      product.brand?.name?.toLowerCase().includes(term)
    );
  }
);

export const selectSortedProducts = createSelector(
  [selectProducts, (state, sortBy, sortOrder) => ({ sortBy, sortOrder })],
  (products, { sortBy, sortOrder }) => {
    const sortedProducts = [...products];
    
    switch (sortBy) {
      case 'price':
        sortedProducts.sort((a, b) => 
          sortOrder === 'desc' ? b.price - a.price : a.price - b.price
        );
        break;
      case 'name':
        sortedProducts.sort((a, b) => 
          sortOrder === 'desc' 
            ? b.name?.localeCompare(a.name)
            : a.name?.localeCompare(b.name)
        );
        break;
      case 'rating':
        sortedProducts.sort((a, b) => {
          const ratingA = a.ratings?.average || 0;
          const ratingB = b.ratings?.average || 0;
          return sortOrder === 'desc' ? ratingB - ratingA : ratingA - ratingB;
        });
        break;
      case 'popularity':
        sortedProducts.sort((a, b) => {
          const popularityA = a.salesCount || 0;
          const popularityB = b.salesCount || 0;
          return sortOrder === 'desc' ? popularityB - popularityA : popularityA - popularityB;
        });
        break;
      case 'createdAt':
      default:
        sortedProducts.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0);
          const dateB = new Date(b.createdAt || 0);
          return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });
        break;
    }
    
    return sortedProducts;
  }
);

// Selectors for accessory filtering
export const selectProductsByAccessory = createSelector(
  [selectProducts, (state, accessoryType) => accessoryType],
  (products, accessoryType) => {
    if (!accessoryType) return products;
    return products.filter(product => 
      product.category?.accessories?.includes(accessoryType)
    );
  }
);

export const selectProductsByMultipleAccessories = createSelector(
  [selectProducts, (state, accessories) => accessories],
  (products, accessories) => {
    if (!accessories || !Array.isArray(accessories) || accessories.length === 0) {
      return products;
    }
    return products.filter(product => 
      accessories.some(accessory => 
        product.category?.accessories?.includes(accessory)
      )
    );
  }
);

// Selectors for product variants
export const selectProductVariants = createSelector(
  [selectCurrentProduct],
  (currentProduct) => currentProduct?.variants || []
);

// Selectors for product colors with images
export const selectProductColorsWithImages = createSelector(
  [selectCurrentProduct],
  (currentProduct) => {
    if (!currentProduct?.colors?.availableColors) return [];
    return currentProduct.colors.availableColors
      .filter(color => color.images && color.images.length > 0)
      .map(color => ({
        ...color,
        primaryImage: color.images.find(img => img.isPrimary) || color.images[0]
      }));
  }
);

// Selector for product stock status
export const selectProductStockStatus = createSelector(
  [selectCurrentProduct],
  (currentProduct) => {
    if (!currentProduct) return { inStock: false, lowStock: false, quantity: 0 };
    
    const hasVariants = currentProduct.variants && currentProduct.variants.length > 0;
    const totalQuantity = hasVariants 
      ? currentProduct.variants.reduce((sum, variant) => sum + (variant.quantity || 0), 0)
      : currentProduct.quantity || 0;
    
    const inStock = totalQuantity > 0;
    const lowStock = inStock && totalQuantity <= (currentProduct.lowStockThreshold || 5);
    
    return {
      inStock,
      lowStock,
      quantity: totalQuantity,
      hasVariants,
      variantsInStock: hasVariants ? currentProduct.variants.filter(v => v.quantity > 0) : []
    };
  }
);

// Export reducer
export default productSlice.reducer;