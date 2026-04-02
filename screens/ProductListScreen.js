// screens/ProductListScreen.js - Updated version

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import ProductCard from '../components/ProductCard';
import styles from '../styles/productListStyles';
import { 
  getAllProducts, 
  searchProducts,
  selectProducts, 
  selectLoading, 
  selectError,
  selectPagination,
  selectFilters,
  setFilters,
  clearFilters
} from '../store/redux/productSlice';
import { fetchBrands, selectBrands, selectBrandLoading } from '../store/redux/brandSlice';

const ProductListScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { category, brand, featured } = route.params || {};
  const isFirstLoad = useRef(true);
  const [refreshing, setRefreshing] = useState(false);
  const prevCategorySlug = useRef(null);
  const prevBrandId = useRef(null);
  
  // Redux state
  const products = useSelector(selectProducts) || [];
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  const pagination = useSelector(selectPagination);
  const brands = useSelector(selectBrands) || [];
  const brandsLoading = useSelector(selectBrandLoading);
  
  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSort, setSelectedSort] = useState('createdAt_desc');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [showBrandFilter, setShowBrandFilter] = useState(false);
  
  // Get the category slug from the category object
  const getCategorySlug = useCallback(() => {
    if (!category) return null;
    // Try to get slug from different possible locations
    return category.seo?.slug || category.slug || category.name?.toLowerCase().replace(/\s+/g, '-');
  }, [category]);
  
  // Memoized fetch params to prevent unnecessary re-renders
  const buildFetchParams = useCallback(() => {
    const params = {
      page: 1,
      limit: 12,
      sortBy: selectedSort.split('_')[0] || 'createdAt',
      sortOrder: selectedSort.split('_')[1] || 'desc'
    };
    
    // IMPORTANT: Use slug instead of category ID (matching ReactJS approach)
    const categorySlug = getCategorySlug();
    if (categorySlug) {
      params.slug = categorySlug;
      console.log('📦 Adding category slug filter:', categorySlug);
    }
    
    // Alternative: If your API also accepts category by ID, keep as fallback
    // if (category && category._id && !params.slug) {
    //   params.category = category._id;
    // }
    
    // Add brand filter from route
    if (brand && brand._id) {
      params.brand = brand._id;
      console.log('🏷️ Adding brand filter:', brand.name, brand._id);
    }
    
    // Add featured filter
    if (featured) {
      params.isFeatured = true;
    }
    
    // Add search query
    if (searchQuery) {
      params.search = searchQuery;
    }
    
    // Add price range
    if (priceRange.min > 0) {
      params.minPrice = priceRange.min;
    }
    if (priceRange.max < 1000) {
      params.maxPrice = priceRange.max;
    }
    
    // Add brand filter from modal
    if (selectedBrands.length > 0) {
      params.brandIds = selectedBrands.join(',');
    }
    
    console.log('🔍 Final params:', params);
    return params;
  }, [getCategorySlug, brand, featured, searchQuery, selectedSort, priceRange, selectedBrands]);
  
  // Single function to fetch products
  const fetchProducts = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    
    try {
      const params = buildFetchParams();
      console.log('🚀 Fetching products with params:', params);
      const result = await dispatch(getAllProducts(params)).unwrap();
      console.log('✅ Fetch result:', {
        productsCount: result?.data?.length || result?.products?.length || 0,
        total: result?.pagination?.total || result?.total || 0
      });
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      if (showRefresh) setRefreshing(false);
    }
  }, [dispatch, buildFetchParams]);
  
  // Initial load - only once
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      console.log('📱 Initial load with category:', category);
      fetchProducts(true);
      // Fetch brands for filter modal
      dispatch(fetchBrands());
    }
  }, [fetchProducts, dispatch, category]);
  
  // Watch for route param changes (category, brand, featured)
  useEffect(() => {
    // Skip initial load
    if (isFirstLoad.current) return;
    
    const currentCategorySlug = getCategorySlug();
    const currentBrandId = brand?._id;
    
    // Check if category or brand actually changed
    const categoryChanged = currentCategorySlug !== prevCategorySlug.current;
    const brandChanged = currentBrandId !== prevBrandId.current;
    
    if (categoryChanged || brandChanged || featured !== undefined) {
      console.log('🔄 Route params changed:', { 
        categorySlug: currentCategorySlug, 
        brand: brand?.name, 
        featured 
      });
      
      // Reset filters when category/brand changes
      setSearchQuery('');
      setSelectedSort('createdAt_desc');
      setPriceRange({ min: 0, max: 1000 });
      setSelectedBrands([]);
      
      // Update refs
      prevCategorySlug.current = currentCategorySlug;
      prevBrandId.current = currentBrandId;
      
      // Fetch products with new params
      fetchProducts(true);
    }
  }, [category, brand, featured, fetchProducts, getCategorySlug]);
  
  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Refresh data when returning to product list
      if (!isFirstLoad.current) {
        console.log('🎯 Screen focused, refreshing products');
        fetchProducts(false);
      }
      
      return () => {};
    }, [fetchProducts])
  );
  
  // Fetch when search, sort, or filters change
  useEffect(() => {
    if (!isFirstLoad.current) {
      // Debounce search to avoid too many requests
      const timeoutId = setTimeout(() => {
        fetchProducts(false);
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  }, [searchQuery, selectedSort, priceRange, selectedBrands, fetchProducts]);
  
  // Handle manual pull-to-refresh
  const handleRefresh = useCallback(() => {
    fetchProducts(true);
  }, [fetchProducts]);
  
  const sortOptions = [
    { label: 'Newest', value: 'createdAt_desc' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Name: A to Z', value: 'name_asc' },
    { label: 'Name: Z to A', value: 'name_desc' },
    { label: 'Highest Rated', value: 'ratings_average_desc' },
    { label: 'Popularity', value: 'salesCount_desc' },
  ];
  
  const handleSearch = useCallback(() => {
    fetchProducts(false);
  }, [fetchProducts]);
  
  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedSort('createdAt_desc');
    setPriceRange({ min: 0, max: 1000 });
    setSelectedBrands([]);
    dispatch(clearFilters());
    fetchProducts(false);
  }, [dispatch, fetchProducts]);
  
  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Icon name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Sort Options */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Sort By</Text>
              {sortOptions.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.filterOption}
                  onPress={() => setSelectedSort(option.value)}
                >
                  <Text style={styles.filterOptionText}>{option.label}</Text>
                  {selectedSort === option.value && (
                    <Icon name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            
            {/* Price Range */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Price Range</Text>
              <View style={styles.priceInputContainer}>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Min"
                  value={priceRange.min.toString()}
                  onChangeText={(text) => setPriceRange({ ...priceRange, min: Number(text) || 0 })}
                  keyboardType="numeric"
                />
                <Text style={styles.priceSeparator}>-</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Max"
                  value={priceRange.max.toString()}
                  onChangeText={(text) => setPriceRange({ ...priceRange, max: Number(text) || 1000 })}
                  keyboardType="numeric"
                />
              </View>
            </View>
            
            {/* Brands */}
            <View style={styles.filterSection}>
              <TouchableOpacity
                style={styles.filterSectionHeader}
                onPress={() => setShowBrandFilter(!showBrandFilter)}
              >
                <Text style={styles.filterSectionTitle}>Brands</Text>
                <Icon 
                  name={showBrandFilter ? 'chevron-up' : 'chevron-down'} 
                  size={20} 
                  color={colors.textSecondary} 
                />
              </TouchableOpacity>
              
              {showBrandFilter && (
                <View style={styles.brandList}>
                  {brandsLoading ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    brands.map(b => (
                      <TouchableOpacity
                        key={b._id}
                        style={styles.brandOption}
                        onPress={() => {
                          if (selectedBrands.includes(b._id)) {
                            setSelectedBrands(selectedBrands.filter(id => id !== b._id));
                          } else {
                            setSelectedBrands([...selectedBrands, b._id]);
                          }
                        }}
                      >
                        <View style={styles.checkbox}>
                          {selectedBrands.includes(b._id) && (
                            <Icon name="checkmark" size={16} color={colors.primary} />
                          )}
                        </View>
                        <Text style={styles.brandName}>{b.name}</Text>
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              )}
            </View>
          </ScrollView>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearAllFilters}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => {
                fetchProducts(false);
                setShowFilters(false);
              }}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  const renderProductGrid = () => {
    if (loading && products.length === 0 && !refreshing) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      );
    }
    
    if (error && products.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Icon name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>Failed to load products</Text>
          <TouchableOpacity onPress={() => fetchProducts(true)}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    if (products.length === 0 && !loading) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="search-outline" size={48} color={colors.gray300} />
          <Text style={styles.emptyText}>No products found</Text>
          <TouchableOpacity onPress={clearAllFilters}>
            <Text style={styles.clearFiltersText}>Clear Filters</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    return (
      <FlatList
        data={products}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
          />
        )}
        keyExtractor={item => item._id}
        numColumns={2}
        columnWrapperStyle={styles.productRow}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListFooterComponent={
          loading && products.length > 0 ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : null
        }
        onEndReached={() => {
          if (pagination?.hasNextPage && !loading) {
            const params = buildFetchParams();
            dispatch(getAllProducts({ ...params, page: (pagination.page || 1) + 1 }));
          }
        }}
        onEndReachedThreshold={0.5}
      />
    );
  };
  
  const getScreenTitle = () => {
    if (category) return category.name;
    if (brand) return brand.name;
    if (featured) return 'Featured Products';
    return 'All Products';
  };
  
  // Update header title
  useEffect(() => {
    navigation.setOptions({
      title: getScreenTitle(),
    });
  }, [category, brand, featured, navigation]);
  
  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="search" size={20} color={colors.gray400} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={20} color={colors.gray400} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Icon name="options-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>
      
      {/* Category Info Banner */}
      {category && (
        <View style={styles.categoryBanner}>
          <Icon name="folder-outline" size={20} color={colors.primary} />
          <Text style={styles.categoryBannerText}>
            Showing products in: {category.name}
          </Text>
        </View>
      )}
      
      {/* Results Info */}
      <View style={styles.resultsInfo}>
        <Text style={styles.resultsText}>
          {pagination?.total || products.length} products found
        </Text>
        {(searchQuery || selectedBrands.length > 0 || priceRange.min > 0 || priceRange.max < 1000) && (
          <TouchableOpacity onPress={clearAllFilters}>
            <Text style={styles.clearFiltersLink}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {/* Product Grid */}
      {renderProductGrid()}
      
      {renderFilterModal()}
    </View>
  );
};

export default ProductListScreen;