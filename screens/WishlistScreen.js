// screens/WishlistScreen.js (Updated)
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { colors } from '../constants/colors';
import { useUserProfile } from '../hooks/useUserProfile';
import { removeFromWishlist } from '../store/redux/authSlice';
import { addToCart, fetchCart } from '../store/redux/cartSlice';
import styles from '../styles/wishListStyles';

const WishlistScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { 
    wishlist, 
    isLoading, 
    isAuthenticated 
  } = useUserProfile();
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [addingToCart, setAddingToCart] = useState({});

  // Handle remove from wishlist
  const handleRemoveItem = useCallback(async (productId, productName) => {
    Alert.alert(
      'Remove from Wishlist',
      `Are you sure you want to remove ${productName || 'this item'} from your wishlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(removeFromWishlist(productId)).unwrap();
              Alert.alert('Success', 'Item removed from wishlist');
            } catch (error) {
              Alert.alert('Error', 'Failed to remove item');
            }
          },
        },
      ]
    );
  }, [dispatch]);

  // Handle add to cart - Following the pattern from ProductDetails
  const handleAddToCart = useCallback(async (product) => {
    // Prevent multiple clicks
    if (addingToCart[product._id]) return;
    
    setAddingToCart(prev => ({ ...prev, [product._id]: true }));
    
    try {
      // Get default selections from product data
      let selectedColor = null;
      let selectedSize = null;
      let selectedVariant = null;
      let price = product.priceRange?.min || 0;
      
      // Get available colors and sizes
      const availableColors = product.colors?.availableColors || [];
      const availableSizes = product.sizeConfig?.availableSizes || [];
      
      // Find first in-stock color
      if (availableColors.length > 0) {
        selectedColor = availableColors.find(c => {
          // Check if this color has any in-stock variants
          const variantsForColor = product.variants?.filter(v => 
            v.color?.value === c.value && v.quantity > 0
          );
          return variantsForColor && variantsForColor.length > 0;
        }) || availableColors[0];
      }
      
      // Find first in-stock size for selected color
      if (selectedColor && availableSizes.length > 0) {
        selectedSize = availableSizes.find(s => {
          // Check if this size has in-stock variant for selected color
          const variantForSizeColor = product.variants?.find(v => 
            v.color?.value === selectedColor.value && 
            v.size?.value === s.value && 
            v.quantity > 0
          );
          return variantForSizeColor;
        }) || availableSizes[0];
      }
      
      // Find the matching variant
      if (selectedColor && selectedSize) {
        selectedVariant = product.variants?.find(v => 
          v.color?.value === selectedColor.value && 
          v.size?.value === selectedSize.value
        );
        
        // Get price from variant or color
        if (selectedVariant) {
          price = selectedVariant.price;
        } else if (selectedColor.price) {
          price = selectedColor.price;
        }
      } else if (selectedColor) {
        // If only color selected (no sizes)
        price = selectedColor.price || product.priceRange?.min || 0;
      }
      
      // Get product image
      let productImage = null;
      if (selectedColor?.images && selectedColor.images.length > 0) {
        productImage = selectedColor.images.find(img => img.isPrimary)?.url || selectedColor.images[0]?.url;
      } else if (product.primaryImage?.url) {
        productImage = product.primaryImage.url;
      } else if (product.colorsWithPrices?.[0]?.images?.[0]?.url) {
        productImage = product.colorsWithPrices[0].images[0].url;
      }
      
      // Prepare cart data matching the ProductDetails format
      const cartData = {
        productId: product._id,
        productName: product.name,
        selectedColor: selectedColor ? {
          name: selectedColor.name,
          value: selectedColor.value,
          hexCode: selectedColor.hexCode,
          price: selectedColor.price || price
        } : null,
        selectedSize: selectedSize ? {
          value: selectedSize.value,
          displayText: selectedSize.displayText || selectedSize.value
        } : null,
        quantity: 1,
        price: price,
        comparePrice: selectedColor?.comparePrice || null,
        sku: selectedVariant?.sku || product.sku,
        images: selectedColor?.images || product.images || [],
        productData: product,
        variant: selectedVariant
      };
      
      console.log('Adding to cart from wishlist:', cartData);
      
      // Dispatch add to cart action
      const result = await dispatch(addToCart(cartData)).unwrap();
      
      if (result?.success) {
        Alert.alert(
          'Added to Cart!',
          `${product.name} has been added to your cart.`,
          [
            { text: 'Continue Shopping', style: 'cancel' },
            { text: 'View Cart', onPress: () => navigation.navigate('CartTab') }
          ]
        );
      } else {
        throw new Error(result?.message || 'Failed to add to cart');
      }
      
    } catch (error) {
      console.error('Failed to add to cart:', error);
      Alert.alert('Error', error.message || 'Failed to add item to cart. Please try again.');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product._id]: false }));
    }
  }, [dispatch, navigation, addingToCart]);

  // Handle add all to cart
  const handleAddAllToCart = useCallback(async () => {
    if (wishlist.length === 0) return;
    
    Alert.alert(
      'Add All to Cart',
      `Add ${wishlist.length} item(s) to your cart?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add All',
          onPress: async () => {
            let successCount = 0;
            let failCount = 0;
            
            for (const product of wishlist) {
              try {
                // Get default selections
                let selectedColor = null;
                let selectedSize = null;
                let selectedVariant = null;
                let price = product.priceRange?.min || 0;
                
                const availableColors = product.colors?.availableColors || [];
                const availableSizes = product.sizeConfig?.availableSizes || [];
                
                if (availableColors.length > 0) {
                  selectedColor = availableColors[0];
                }
                if (selectedColor && availableSizes.length > 0) {
                  selectedSize = availableSizes[0];
                }
                if (selectedColor && selectedSize) {
                  selectedVariant = product.variants?.find(v => 
                    v.color?.value === selectedColor.value && 
                    v.size?.value === selectedSize.value
                  );
                  if (selectedVariant) price = selectedVariant.price;
                  else if (selectedColor.price) price = selectedColor.price;
                } else if (selectedColor?.price) {
                  price = selectedColor.price;
                }
                
                const cartData = {
                  productId: product._id,
                  productName: product.name,
                  selectedColor: selectedColor ? {
                    name: selectedColor.name,
                    value: selectedColor.value,
                    hexCode: selectedColor.hexCode,
                    price: selectedColor.price || price
                  } : null,
                  selectedSize: selectedSize ? {
                    value: selectedSize.value,
                    displayText: selectedSize.displayText || selectedSize.value
                  } : null,
                  quantity: 1,
                  price: price,
                  images: selectedColor?.images || product.images || [],
                  productData: product,
                  variant: selectedVariant
                };
                
                await dispatch(addToCart(cartData)).unwrap();
                successCount++;
              } catch (error) {
                console.error('Failed to add product to cart:', product.name, error);
                failCount++;
              }
            }
            
            if (successCount > 0) {
              Alert.alert(
                'Items Added',
                `${successCount} item(s) added to cart${failCount > 0 ? `, ${failCount} item(s) failed` : ''}.`,
                [
                  { text: 'Continue Shopping', style: 'cancel' },
                  { text: 'View Cart', onPress: () => navigation.navigate('CartTab') }
                ]
              );
            } else if (failCount > 0) {
              Alert.alert('Error', 'Failed to add items to cart. Please try again.');
            }
          },
        },
      ]
    );
  }, [wishlist, dispatch, navigation]);

  // Handle bulk remove
  const handleBulkRemove = useCallback(() => {
    if (selectedItems.length === 0) return;
    
    Alert.alert(
      'Remove Items',
      `Are you sure you want to remove ${selectedItems.length} item(s) from your wishlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              for (const itemId of selectedItems) {
                await dispatch(removeFromWishlist(itemId)).unwrap();
              }
              setSelectedItems([]);
              setIsSelectionMode(false);
              Alert.alert('Success', `${selectedItems.length} item(s) removed from wishlist`);
            } catch (error) {
              Alert.alert('Error', 'Failed to remove some items');
            }
          },
        },
      ]
    );
  }, [dispatch, selectedItems]);

  // Toggle selection for an item
  const toggleSelection = useCallback((productId) => {
    setSelectedItems(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  }, []);

  // Select/Deselect all
  const toggleSelectAll = useCallback(() => {
    if (selectedItems.length === wishlist.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(wishlist.map(item => item._id));
    }
  }, [selectedItems, wishlist]);

  // Handle refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchCart());
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, [dispatch]);

  // Navigate to product details
  const navigateToProduct = useCallback((productId) => {
    navigation.navigate('ProductDetails', { productId });
  }, [navigation]);

  // Get product display price
  const getProductPrice = useCallback((product) => {
    if (product.displayPrice) return product.displayPrice;
    if (product.priceRange?.display) return product.priceRange.display;
    if (product.priceRange?.min) return `$${product.priceRange.min.toFixed(2)}`;
    return 'Price not available';
  }, []);

  // Get product image
  const getProductImage = useCallback((product) => {
    if (product.primaryImage?.url) return product.primaryImage.url;
    if (product.colorsWithPrices?.[0]?.images?.[0]?.url) {
      return product.colorsWithPrices[0].images[0].url;
    }
    return 'https://via.placeholder.com/150';
  }, []);

  // Get product discount
  const getProductDiscount = useCallback((product) => {
    if (product.hasDiscount && product.primaryImage?.colorComparePrice) {
      const discount = Math.round(
        ((product.primaryImage.colorComparePrice - product.primaryImage.colorPrice) / 
        product.primaryImage.colorComparePrice) * 100
      );
      return discount;
    }
    if (product.discountPercentage > 0) return product.discountPercentage;
    return 0;
  }, []);

  // Check if product is in stock
  const isProductInStock = useCallback((product) => {
    return product.inStock === true;
  }, []);

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="heart-outline" size={80} color={colors.gray300} />
      <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
      <Text style={styles.emptySubtitle}>
        Save your favorite items here and never lose them!
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => navigation.navigate('HomeTab')}
      >
        <Text style={styles.shopButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  // Render wishlist item
  const renderWishlistItem = ({ item }) => {
    const isSelected = selectedItems.includes(item._id);
    const productImage = getProductImage(item);
    const price = getProductPrice(item);
    const discount = getProductDiscount(item);
    const inStock = isProductInStock(item);
    const isAdding = addingToCart[item._id];
    
    return (
      <TouchableOpacity
        style={[styles.itemContainer, isSelected && styles.itemSelected]}
        onPress={() => isSelectionMode ? toggleSelection(item._id) : navigateToProduct(item._id)}
        activeOpacity={0.7}
      >
        {isSelectionMode && (
          <View style={styles.checkboxContainer}>
            <Icon 
              name={isSelected ? "checkbox" : "square-outline"} 
              size={24} 
              color={isSelected ? colors.primary : colors.gray400} 
            />
          </View>
        )}
        
        <Image source={{ uri: productImage }} style={styles.productImage} />
        
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>
          
          <View style={styles.priceContainer}>
            <Text style={styles.currentPrice}>{price}</Text>
            {discount > 0 && (
              <Text style={styles.discountBadge}>-{discount}%</Text>
            )}
          </View>
          
          {item.ratings?.average > 0 && (
            <View style={styles.ratingContainer}>
              <Icon name="star" size={14} color={colors.warning} />
              <Text style={styles.ratingText}>{item.ratings.average.toFixed(1)}</Text>
              <Text style={styles.reviewCount}>({item.ratings.count})</Text>
            </View>
          )}
          
          {!inStock && (
            <Text style={styles.outOfStock}>Out of Stock</Text>
          )}
        </View>
        
        {!isSelectionMode && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.cartButton, (!inStock || isAdding) && styles.disabledButton]}
              onPress={() => inStock && handleAddToCart(item)}
              disabled={!inStock || isAdding}
            >
              {isAdding ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Icon name="cart-outline" size={20} color={colors.white} />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => handleRemoveItem(item._id, item.name)}
            >
              <Icon name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Header component
  const HeaderComponent = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
     
      
        {wishlist.length > 0 && (
          <TouchableOpacity onPress={() => setIsSelectionMode(!isSelectionMode)}>
            <Text style={styles.selectButton}>
              {isSelectionMode ? 'Cancel' : 'Select'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      {wishlist.length > 0 && (
        <View style={styles.headerStats}>
          <Text style={styles.statsText}>
            {wishlist.length} item{wishlist.length !== 1 ? 's' : ''}
          </Text>
          {!isSelectionMode && (
            <TouchableOpacity onPress={handleAddAllToCart}>
              <Text style={styles.addAllText}>Add All to Cart</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );

  // Footer component for selection mode
  const FooterComponent = () => {
    if (!isSelectionMode || wishlist.length === 0) return null;
    
    return (
      <View style={styles.footer}>
        <TouchableOpacity onPress={toggleSelectAll} style={styles.selectAllButton}>
          <Icon 
            name={selectedItems.length === wishlist.length ? "checkbox" : "square-outline"} 
            size={20} 
            color={colors.primary} 
          />
          <Text style={styles.selectAllText}>
            {selectedItems.length === wishlist.length ? 'Deselect All' : 'Select All'}
          </Text>
        </TouchableOpacity>
        
        {selectedItems.length > 0 && (
          <TouchableOpacity style={styles.bulkRemoveButton} onPress={handleBulkRemove}>
            <Icon name="trash-outline" size={20} color={colors.error} />
            <Text style={styles.bulkRemoveText}>
              Remove ({selectedItems.length})
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={wishlist}
        renderItem={renderWishlistItem}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={HeaderComponent}
        ListFooterComponent={FooterComponent}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={wishlist.length === 0 ? styles.emptyList : styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};



export default WishlistScreen;