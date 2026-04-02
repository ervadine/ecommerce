// screens/CartScreen.js
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import styles from '../styles/cartStyles';
// Import your color constants for UI styling
import { colors } from '../constants/colors';

// Import your Redux selectors and actions
import {
  fetchCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
  incrementItemQuantity,
  decrementItemQuantity,
  selectCartItems,
  selectCartItemCount,
  selectCartTotal,
  selectDiscountedTotal,
  selectDiscountAmount,
  selectCoupon,
  selectCartLoading,
  selectCartError,
  selectItemLoading
} from '../store/redux/cartSlice';

import { 
  fetchCategories, 
  selectCategories, 
  selectLoadingStates 
} from '../store/redux/categorySlice';

import { 
  selectTaxRate, 
  fetchTaxRate 
} from '../store/redux/companySlice';

const CartScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const isFirstLoad = useRef(true);
  
  // Select cart data from Redux store
  const cartItems = useSelector(selectCartItems);
  const cartCount = useSelector(selectCartItemCount);
  const totalPrice = useSelector(selectCartTotal);
  const discountedTotal = useSelector(selectDiscountedTotal);
  const discountAmount = useSelector(selectDiscountAmount);
  const coupon = useSelector(selectCoupon);
  const loading = useSelector(selectCartLoading);
  const error = useSelector(selectCartError);
  const itemLoading = useSelector(selectItemLoading);
   const categoriesState = useSelector(selectCategories);
  // Select tax rate from Redux store
  let taxRate = useSelector(selectTaxRate);
  
  // Local state
  const [isProcessing, setIsProcessing] = useState({});
  const [couponCode, setCouponCode] = useState('');
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [imageErrors, setImageErrors] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Single function to fetch all required data
  const fetchAllData = useCallback(async (showLoading = false) => {
    if (showLoading) setIsRefreshing(true);
    
    try {
      // Fetch cart data
      await dispatch(fetchCart()).unwrap();
      
      // Fetch tax rate if not available
      if (!taxRate) {
        await dispatch(fetchTaxRate());
      }
      
      // Fetch categories if not available
     
      if (!categoriesState || categoriesState.length === 0) {
        await dispatch(fetchCategories());
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      if (showLoading) setIsRefreshing(false);
    }
  }, [dispatch, taxRate]);
  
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
      // Refresh cart data when screen is focused
      fetchAllData(false);
      
      return () => {
        // Cleanup if needed
      };
    }, [fetchAllData])
  );
  
  // Update quantity with optimistic update
  const updateQuantity = useCallback(async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      dispatch(removeFromCart(itemId));
      return;
    }
    
    setIsProcessing(prev => ({ ...prev, [itemId]: true }));
    
    try {
      const currentItem = cartItems.find(item => item._id === itemId);
      if (currentItem) {
        if (newQuantity > currentItem.quantity) {
          dispatch(incrementItemQuantity(itemId));
        } else if (newQuantity < currentItem.quantity) {
          dispatch(decrementItemQuantity(itemId));
        }
        
        await dispatch(updateCartItem({ itemId, quantity: newQuantity })).unwrap();
      }
    } catch (error) {
      console.error('Failed to update quantity:', error);
      dispatch(fetchCart());
      Alert.alert('Error', 'Failed to update quantity. Please try again.');
    } finally {
      setIsProcessing(prev => ({ ...prev, [itemId]: false }));
    }
  }, [cartItems, dispatch]);
  
  // Remove item from cart
  const removeItem = useCallback(async (itemId) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setIsProcessing(prev => ({ ...prev, [itemId]: true }));
            try {
              await dispatch(removeFromCart(itemId)).unwrap();
            } catch (error) {
              console.error('Failed to remove item:', error);
              Alert.alert('Error', 'Failed to remove item. Please try again.');
            } finally {
              setIsProcessing(prev => ({ ...prev, [itemId]: false }));
            }
          }
        }
      ]
    );
  }, [dispatch]);
  
  // Handle clear cart with confirmation
  const handleClearCart = useCallback(() => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to clear your cart? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => dispatch(clearCart())
        }
      ]
    );
  }, [dispatch]);
  
  // Handle apply coupon
  const handleApplyCoupon = useCallback(async () => {
    if (!couponCode.trim()) {
      Alert.alert('Error', 'Please enter a coupon code');
      return;
    }
    
    setApplyingCoupon(true);
    
    try {
      const result = await dispatch(applyCoupon({ code: couponCode.toUpperCase() })).unwrap();
      if (result.success) {
        Alert.alert('Success', `Coupon ${couponCode.toUpperCase()} applied successfully!`);
        setCouponCode('');
        setShowCouponInput(false);
      } else {
        Alert.alert('Error', result.message || 'Invalid coupon code');
      }
    } catch (error) {
      console.error('Failed to apply coupon:', error);
      Alert.alert('Error', error.message || 'Failed to apply coupon. Please try again.');
    } finally {
      setApplyingCoupon(false);
    }
  }, [dispatch, couponCode]);
  
  // Handle remove coupon
  const handleRemoveCoupon = useCallback(() => {
    Alert.alert(
      'Remove Coupon',
      'Are you sure you want to remove this coupon?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(removeCoupon()).unwrap();
              Alert.alert('Success', 'Coupon removed successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to remove coupon');
            }
          }
        }
      ]
    );
  }, [dispatch]);
  
  // Handle checkout navigation
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart before checking out.');
      return;
    }
    navigation.navigate('Checkout');
  };
  
  // Handle manual refresh (pull to refresh)
  const handleRefresh = useCallback(() => {
    fetchAllData(true);
  }, [fetchAllData]);
  
  // Handle image error
  const handleImageError = (itemId) => {
    setImageErrors(prev => ({ ...prev, [itemId]: true }));
  };
  
  // Get product image URL from various sources
  const getProductImage = useCallback((cartItem) => {
    // If image error occurred, return placeholder
    if (imageErrors[cartItem._id]) {
      return 'https://via.placeholder.com/300x300/F2F2F7/8E8E93?text=No+Image';
    }
    
    const product = cartItem.product || {};
    const selectedColor = cartItem.selectedColor;
    
    // Try to get image from cart item first
    if (cartItem.image) {
      return cartItem.image;
    }
    
    // Try to get image from product.colors.availableColors
    if (selectedColor && product.colors && product.colors.availableColors) {
      // Try exact match first
      let colorObj = product.colors.availableColors.find(c => c.value === selectedColor);
      
      // If not found, try case-insensitive or trimmed match
      if (!colorObj) {
        const searchValue = selectedColor.toLowerCase().trim();
        colorObj = product.colors.availableColors.find(c => 
          c.value.toLowerCase().trim() === searchValue
        );
      }
      
      // If still not found, try to match by name
      if (!colorObj) {
        const silverNames = ['silver', 'gray', 'grey'];
        if (silverNames.some(name => selectedColor.toLowerCase().includes(name))) {
          colorObj = product.colors.availableColors.find(c => 
            c.name.toLowerCase().includes('silver') || 
            c.name.toLowerCase().includes('gray')
          );
        }
      }
      
      if (colorObj && colorObj.images && colorObj.images.length > 0) {
        const primaryImage = colorObj.images.find(img => img.isPrimary) || colorObj.images[0];
        if (primaryImage && primaryImage.url) {
          return primaryImage.url;
        }
      }
    }
    
    // Try to get from product.primaryImage
    if (product.primaryImage?.url) {
      return product.primaryImage.url;
    }
    
    // Try to get from product.images array
    if (product.images && product.images.length > 0) {
      const primaryImage = product.images.find(img => img.isPrimary) || product.images[0];
      if (primaryImage?.url) {
        return primaryImage.url;
      }
    }
    
    // Return placeholder if no image found
    return 'https://via.placeholder.com/300x300/F2F2F7/8E8E93?text=No+Image';
  }, [imageErrors]);
  
  // Get color display name
  const getColorDisplayName = useCallback((cartItem) => {
    const selectedColor = cartItem.selectedColor;
    const product = cartItem.product || {};
    
    if (!selectedColor) return null;
    
    // Try to get color name from colors.availableColors (correct structure)
    if (product.colors?.availableColors) {
      const colorObj = product.colors.availableColors.find(c => c.value === selectedColor);
      if (colorObj?.name) {
        return colorObj.name;
      }
    }
    
    // Try to get from colorsWithPrices (for backward compatibility)
    if (product.colorsWithPrices) {
      const colorObj = product.colorsWithPrices.find(c => c.value === selectedColor);
      if (colorObj?.name) {
        return colorObj.name;
      }
    }
    
    // Return the color value as fallback
    return selectedColor;
  }, []);
  
  // Get size display name
  const getSizeDisplayName = useCallback((cartItem) => {
    const selectedSize = cartItem.selectedSize;
    const product = cartItem.product || {};
    
    if (!selectedSize) return null;
    
    // Try to get size name from sizeConfig (correct structure)
    if (product.sizeConfig?.availableSizes) {
      const sizeObj = product.sizeConfig.availableSizes.find(s => s.value === selectedSize);
      if (sizeObj?.displayText) {
        return sizeObj.displayText;
      }
    }
    
    // Return the size value as fallback
    return selectedSize;
  }, []);
  
  // Transform cart items for display
  const transformedCartItems = useMemo(() => {
    if (!Array.isArray(cartItems)) return [];
    
    return cartItems.map((cartItem, index) => {
      const product = cartItem.product || {};
      const selectedColor = cartItem.selectedColor;
      const selectedSize = cartItem.selectedSize;
      
      // Get color name
      const colorName = getColorDisplayName(cartItem);
      
      // Get size name
      const sizeName = getSizeDisplayName(cartItem);
      
      // Get image URL
      const imageUrl = getProductImage(cartItem);
      
      // Create variant display string
      let variantDisplay = '';
      if (colorName && sizeName) {
        variantDisplay = `${colorName} / ${sizeName}`;
      } else if (colorName) {
        variantDisplay = colorName;
      } else if (sizeName) {
        variantDisplay = sizeName;
      }
      
      return {
        id: cartItem._id || `item-${index}`,
        productId: product._id,
        name: product.name || 'Unnamed Product',
        price: cartItem.price || 0,
        quantity: cartItem.quantity || 1,
        image: imageUrl,
        colorName: colorName,
        sizeName: sizeName,
        variantDisplay: variantDisplay,
        product: product,
        selectedSize: selectedSize,
        selectedColor: selectedColor,
        isProcessing: isProcessing[cartItem._id] || false
      };
    });
  }, [cartItems, isProcessing, getProductImage, getColorDisplayName, getSizeDisplayName]);
  
  const isEmptyCart = !transformedCartItems || transformedCartItems.length === 0;
  
  // Calculate subtotal from transformed items (more reliable)
  const calculatedSubtotal = useMemo(() => {
    if (isEmptyCart) return 0;
    return transformedCartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
  }, [transformedCartItems, isEmptyCart]);
  
  // Use either Redux total or calculated subtotal
  const safeTotalPrice = isEmptyCart ? 0 : (totalPrice || calculatedSubtotal);
  
  // Calculate discounted total
  const safeDiscountedTotal = useMemo(() => {
    if (isEmptyCart) return 0;
    if (discountedTotal !== null && discountedTotal !== undefined && discountedTotal < safeTotalPrice && discountedTotal > 0) {
      return Number(discountedTotal.toFixed(2));
    }
    return safeTotalPrice;
  }, [isEmptyCart, discountedTotal, safeTotalPrice]);
  
  // Calculate shipping (free over $50)
  const shipping = safeTotalPrice > 50 ? 0 : 10;
  const taxRateValue = taxRate/100 || 0.1; // Default 10% if not set
  const taxAmount = (safeDiscountedTotal * taxRateValue).toFixed(2);
  
  // Calculate tax percentage for display (multiply by 100 only for display)
  const taxPercentage = (taxRateValue).toFixed(2);
  
  // Calculate final total
  const finalTotal = (safeDiscountedTotal + shipping + parseFloat(taxAmount)).toFixed(2)
  
  // Calculate discount amount
  const discountAmountValue = safeTotalPrice - safeDiscountedTotal;
  
  // Render cart item component
  const renderCartItem = ({ item }) => (
    <View style={styles.cartItem}>
      <Image 
        source={{ uri: item.image }} 
        style={styles.itemImage}
        onError={() => handleImageError(item.id)}
      />
      
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
        
        {/* Display color and size */}
        {item.variantDisplay ? (
          <View style={styles.variantContainer}>
            <Icon name="color-palette-outline" size={12} color={colors.textSecondary} />
            <Text style={styles.itemVariant}>{item.variantDisplay}</Text>
          </View>
        ) : null}
        
        {/* Display color separately if needed */}
        {item.colorName && !item.sizeName ? (
          <View style={styles.variantContainer}>
            <Icon name="color-palette-outline" size={12} color={colors.textSecondary} />
            <Text style={styles.itemVariant}>Color: {item.colorName}</Text>
          </View>
        ) : null}
        
        {/* Display size separately if needed */}
        {item.sizeName && !item.colorName ? (
          <View style={styles.variantContainer}>
            <Icon name="resize-outline" size={12} color={colors.textSecondary} />
            <Text style={styles.itemVariant}>Size: {item.sizeName}</Text>
          </View>
        ) : null}
        
        <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
        
        <View style={styles.itemActions}>
          <View style={styles.quantityContainer}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.id, item.quantity - 1)}
              disabled={item.isProcessing}
            >
              <Icon name="remove" size={16} color={colors.textPrimary} />
            </TouchableOpacity>
            
            {item.isProcessing ? (
              <ActivityIndicator size="small" color={colors.primary} style={styles.quantityLoading} />
            ) : (
              <Text style={styles.quantityText}>{item.quantity}</Text>
            )}
            
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.id, item.quantity + 1)}
              disabled={item.isProcessing}
            >
              <Icon name="add" size={16} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeItem(item.id)}
            disabled={item.isProcessing}
          >
            <Icon name="trash-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
  
  // Render empty cart state
  const renderEmptyCart = () => (
    <View style={styles.emptyContainer}>
      <Icon name="cart-outline" size={64} color={colors.gray300} />
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptyText}>
        Looks like you haven't added anything to your cart yet
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.shopButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );
  

  
  // Render order summary
  const renderSummary = () => (
    <View style={styles.summary}>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Subtotal</Text>
        <Text style={styles.summaryValue}>${safeTotalPrice.toFixed(2)}</Text>
      </View>
      
      {discountAmountValue > 0 && (
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Discount</Text>
          <Text style={[styles.summaryValue, styles.discountValue]}>
            -${discountAmountValue.toFixed(2)}
          </Text>
        </View>
      )}
      
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Shipping</Text>
        <Text style={styles.summaryValue}>
          {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
        </Text>
      </View>
      
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Tax ({taxPercentage}%)</Text>
        <Text style={styles.summaryValue}>${taxAmount}</Text>
      </View>
      
      <View style={[styles.summaryRow, styles.totalRow]}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>${finalTotal}</Text>
      </View>
      
      <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
        <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.clearCartButton} onPress={handleClearCart}>
        <Text style={styles.clearCartText}>Clear Cart</Text>
      </TouchableOpacity>
    </View>
  );
  
  // Loading state
  if (loading && cartItems.length === 0 && !isRefreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading your cart...</Text>
      </View>
    );
  }
  
  // Error state
  if (error && !isRefreshing) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => fetchAllData(true)}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // Empty cart state
  if (isEmptyCart && !loading) {
    return renderEmptyCart();
  }
  
  // Main render
  return (
    <View style={styles.container}>
      <FlatList
        data={transformedCartItems}
        renderItem={renderCartItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.cartList}
        showsVerticalScrollIndicator={false}
    
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
      
      {renderSummary()}
    </View>
  );
};



export default CartScreen;