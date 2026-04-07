// screens/HomeScreen.js
import React, { useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ProductCard from '../components/ProductCard';
import styles from '../styles/homeStyles';
import { 
  selectCategories, 
  fetchCategories, 
  selectCategoryError,
  selectCategoryLoading
} from '../store/redux/categorySlice';
import { 
  fetchBrands, 
  selectBrands, 
  selectBrandError,
  selectBrandLoading
} from '../store/redux/brandSlice';
import { 
  fetchCompany, 
  selectCompany 
} from '../store/redux/companySlice';
import {
  getAllProducts,
  selectProducts,
  selectLoading,
  selectError,
  selectPagination
} from '../store/redux/productSlice';

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const isFirstLoad = useRef(true);
  const [refreshing, setRefreshing] = React.useState(false);
  
  // Redux state
  const categories = useSelector(selectCategories) || [];
  const brands = useSelector(selectBrands) || [];
  const products = useSelector(selectProducts) || [];
  const company = useSelector(selectCompany);
  const pagination = useSelector(selectPagination);
  
  // Loading states
  const categoriesLoading = useSelector(selectCategoryLoading);
  const brandsLoading = useSelector(selectBrandLoading);
  const productsLoading = useSelector(selectLoading);
  
  // Error states
  const categoriesError = useSelector(selectCategoryError);
  const brandsError = useSelector(selectBrandError);
  const productsError = useSelector(selectError);
  
  // Filter parent categories (categories with no parent)
  const parentCategories = categories
    .filter(cat => !cat.parent)
    .slice(0, 4);
  
  // Show all brands (not just featured ones) - limit to 4 for home screen
  const displayedBrands = brands.slice(0, 4);
  
  // Get all products (no featured filter)
  const allProducts = products.slice(0, 10); // Show first 4 products on home screen
  
  // Single function to fetch all data
  const fetchAllData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    
    try {
      // Fetch all data in parallel for better performance
      await Promise.all([
        dispatch(fetchCategories()).unwrap(),
        dispatch(fetchBrands()).unwrap(),
        dispatch(getAllProducts({ page: 1, limit: 10})).unwrap(),
        dispatch(fetchCompany()).unwrap(),
      ]);
    } catch (error) {
      console.error('Failed to fetch home data:', error);
    } finally {
      if (showRefresh) setRefreshing(false);
    }
  }, [dispatch]);
  
  // Initial load - only once
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      fetchAllData(true);
    }
  }, [fetchAllData]);
  
  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Refresh data when returning to home screen (silent refresh)
      fetchAllData(false);
      
      return () => {
        // Cleanup if needed
      };
    }, [fetchAllData])
  );
  
  // Handle manual pull-to-refresh
  const handleRefresh = useCallback(() => {
    fetchAllData(true);
  }, [fetchAllData]);
  
  const renderHeader = () => (
    <View>
      {/* Hero Banner */}
      <View style={styles.heroBanner}>
        <Image
          source={{ uri: company?.bannerImage?.url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500' }}
          style={styles.heroImage}
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>{company?.saleTitle || 'Dar Collection'}</Text>
          {/* <Text style={styles.heroSubtitle}>{company?.saleSubtitle || 'Up to 50% off'}</Text> */}
          <TouchableOpacity 
            style={styles.shopNowButton}
            onPress={() => navigation.navigate('ProductList', { category: null })}
          >
            <Text style={styles.shopNowText}>Shop Now</Text>
          </TouchableOpacity> 
        </View>
      </View>

      {/* Categories Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        {categoriesLoading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#000" />
          </View>
        ) : categoriesError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Failed to load categories</Text>
            <TouchableOpacity onPress={() => dispatch(fetchCategories())}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={parentCategories}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.categoryItem}
                onPress={() => navigation.navigate('ProductList', { category: item })}
              >
                <Image 
                  source={{ uri: item.image?.url || 'https://via.placeholder.com/100' }}
                  style={styles.categoryImage}
                />
                <Text style={styles.categoryName}>{item.name}</Text>
              </TouchableOpacity>
            )}
            keyExtractor={item => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No categories available</Text>
              </View>
            }
          />
        )}
      </View>

      {/* Products Section Header */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Our Products</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ProductList')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
  
  const renderProductGrid = () => {
    if (productsLoading && !refreshing && allProducts.length === 0) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      );
    }
    
    if (productsError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load products</Text>
          <TouchableOpacity onPress={() => dispatch(getAllProducts({ page: 1, limit: 10 }))}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    if (allProducts.length === 0 && !productsLoading) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No products available</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.productGrid}>
        {allProducts.map(product => (
          <ProductCard
            key={product._id}
            product={product}
            onPress={() => navigation.navigate('ProductDetail', { productId: product._id })}
          />
        ))}
      </View>
    );
  };
  
  const renderBrandsSection = () => {
    if (brandsLoading && !refreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      );
    }
    
    if (brandsError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load brands</Text>
          <TouchableOpacity onPress={() => dispatch(fetchBrands())}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    if (displayedBrands.length === 0 && !brandsLoading) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No brands available</Text>
        </View>
      );
    }
    
    return (
      <FlatList
        data={displayedBrands}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.brandItem}
            onPress={() => navigation.navigate('ProductList', { brand: item })}
          >
            <Image 
              source={{ uri: item.logo?.url || item.logoUrl }}
              style={styles.brandLogo}
              resizeMode="contain"
            />
          </TouchableOpacity>
        )}
        keyExtractor={item => item._id}
        horizontal
        showsHorizontalScrollIndicator={false}
      />
    );
  };

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#000']}
          tintColor="#000"
        />
      }
    >
      {renderHeader()}
      {renderProductGrid()}
      
      {/* Brands Section */}
      <View style={[styles.section, styles.lastSection]}>
        <Text style={styles.sectionTitle}>Top Brands</Text>
        {renderBrandsSection()}
      </View>
    </ScrollView>
  );
};

export default HomeScreen;