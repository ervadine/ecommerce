import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { colors } from '../constants/colors';
import styles from '../styles/categoryStyles';
import { 
  selectCategories, 
  fetchCategories, 
  selectCategoryError,
  selectCategoryLoading,
  selectCategoryTree
} from '../store/redux/categorySlice';
import { getAllProducts, selectProducts, selectLoading } from '../store/redux/productSlice';

const CategoriesScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  
  // Redux state
  const categories = useSelector(selectCategories) || [];
  const products = useSelector(selectProducts) || [];
  const categoryTree = useSelector(selectCategoryTree);
  const loading = useSelector(selectCategoryLoading);
  const error = useSelector(selectCategoryError);
  
  // Get parent categories (categories with no parent)
  const parentCategories = categories.filter(cat => !cat.parent);
  
  // Get child categories for a given category
  const getChildCategories = (categoryId) => {
    return categories.filter(cat => cat.parent === categoryId || cat.parent?._id === categoryId);
  };
  
  // Get product count for a category
  const getProductCount = (categoryId) => {
    return products.filter(product => {
      // Check if product's category matches the category ID
      if (product.category?._id === categoryId || product.category === categoryId) {
        return true;
      }
      // Also check if product belongs to any subcategory of this category
      const childCategories = getChildCategories(categoryId);
      return childCategories.some(child => 
        product.category?._id === child._id || product.category === child._id
      );
    }).length;
  };
  
  useEffect(() => {
    // Fetch categories when component mounts
    dispatch(fetchCategories());
    // Fetch products to count products per category
    dispatch(getAllProducts({ limit: 100 }));
  }, [dispatch]);
  
  const renderCategory = ({ item }) => {
    const subcategories = getChildCategories(item._id);
    const productCount = getProductCount(item._id);
    
    // Get the image URL - try different possible locations
    const imageUrl = item.image?.url || 
                     item.primaryImage?.url || 
                     (item.colorsWithPrices?.[0]?.images?.[0]?.url) ||
                     'https://via.placeholder.com/300';
    
    return (
      <TouchableOpacity
        style={styles.categoryCard}
        onPress={() => navigation.navigate('ProductList', { category: item })}
      >
        <Image
          source={{ uri: imageUrl }}
          style={styles.categoryImage}
        />
        
        <View style={styles.categoryContent}>
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryName}>{item.name}</Text>
            <Text style={styles.productCount}>{productCount} products</Text>
            
            {subcategories.length > 0 && (
              <View style={styles.subcategories}>
                {subcategories.slice(0, 3).map(sub => (
                  <TouchableOpacity
                    key={sub._id}
                    style={styles.subcategoryTag}
                    onPress={() => navigation.navigate('ProductList', { category: sub })}
                  >
                    <Text style={styles.subcategoryText}>{sub.name}</Text>
                  </TouchableOpacity>
                ))}
                {subcategories.length > 3 && (
                  <Text style={styles.moreText}>+{subcategories.length - 3} more</Text>
                )}
              </View>
            )}
          </View>
          
          <View style={styles.arrowContainer}>
            <Text style={styles.arrow}>›</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  
  if (loading && parentCategories.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading categories...</Text>
      </View>
    );
  }
  
  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Failed to load categories</Text>
        <TouchableOpacity onPress={() => dispatch(fetchCategories())}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  if (parentCategories.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No categories available</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <FlatList
        data={parentCategories}
        renderItem={renderCategory}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.categoryList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};


// Merge with existing styles or export separately
export default CategoriesScreen;