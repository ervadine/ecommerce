// screens/WishlistScreen.js (Complete working version)
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch } from 'react-redux';
import { colors } from '../constants/colors';
import { useUserProfile } from '../hooks/useUserProfile';
import { removeFromWishlist } from '../store/redux/authSlice'; 
import { addToCart, fetchCart } from '../store/redux/cartSlice';
import styles from '../styles/wishListStyles';
import {getProfile} from '../store/redux/authSlice'
import { useEffect } from 'react';
const WishlistScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { 
    wishlist, 
    isLoading, 
    isAuthenticated,
    fetchPaymentCards 
  } = useUserProfile();


  useEffect(()=>{
   if(wishlist){
     dispatch(getProfile())
   }
  },[dispatch,wishlist.length])
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [addingToCart, setAddingToCart] = useState({});

  // Check if product is in stock (any size/color combination available)
  const isProductInStock = useCallback((product) => {
    // Check colorsWithPrice array (from your data structure)
    if (product.colorsWithPrice && product.colorsWithPrice.length > 0) {
      const hasAnyInStock = product.colorsWithPrice.some(color => {
        if (color.quantityConfig?.quantities && color.quantityConfig.quantities.length > 0) {
          return color.quantityConfig.quantities.some(sizeConfig => 
            sizeConfig.inStock === true && sizeConfig.quantity > 0
          );
        }
        return color.inStock === true;
      });
      return hasAnyInStock;
    }
    
    // Check colors.availableColors array
    if (product.colors?.availableColors && product.colors.availableColors.length > 0) {
      const hasAnyInStock = product.colors.availableColors.some(color => {
        if (color.quantityConfig?.quantities && color.quantityConfig.quantities.length > 0) {
          return color.quantityConfig.quantities.some(sizeConfig => 
            sizeConfig.inStock === true && sizeConfig.quantity > 0
          );
        }
        return color.inStock === true;
      });
      return hasAnyInStock;
    }
    
    // Check variants array
    if (product.variants && product.variants.length > 0) {
      return product.variants.some(variant => variant.quantity > 0);
    }
    
    // Fallback to inStock flag
    return product.inStock === true;
  }, []);

  // Get product image (extract from the correct structure)
  const getProductImage = useCallback((product) => {
    // Check colorsWithPrice array first
    if (product.colorsWithPrice && product.colorsWithPrice.length > 0) {
      const colorWithImage = product.colorsWithPrice.find(c => c.images && c.images.length > 0);
      if (colorWithImage && colorWithImage.images[0]) {
        return colorWithImage.images[0].url;
      }
    }
    
    // Check colors.availableColors
    if (product.colors?.availableColors && product.colors.availableColors.length > 0) {
      const colorWithImage = product.colors.availableColors.find(c => c.images && c.images.length > 0);
      if (colorWithImage && colorWithImage.images[0]) {
        return colorWithImage.images[0].url;
      }
    }
    
    // Fallback placeholder
    return 'https://via.placeholder.com/150?text=No+Image';
  }, []);

  // Get product display price
  const getProductPrice = useCallback((product) => {
    // Check if displayPrice exists
    if (product.displayPrice) return product.displayPrice;
    
    // Check priceRange
    if (product.priceRange) {
      if (product.priceRange.min === product.priceRange.max) {
        return `$${product.priceRange.min.toFixed(2)}`;
      }
      return `$${product.priceRange.min.toFixed(2)} - $${product.priceRange.max.toFixed(2)}`;
    }
    
    // Check colorsWithPrice for price
    if (product.colorsWithPrice && product.colorsWithPrice.length > 0) {
      const firstColor = product.colorsWithPrice[0];
      if (firstColor.price) {
        return `$${firstColor.price.toFixed(2)}`;
      }
    }
    
    return 'Price not available';
  }, []);

  // Get product discount
  const getProductDiscount = useCallback((product) => {
    if (product.discountPercentage > 0) return product.discountPercentage;
    
    // Check colorsWithPrice for discount
    if (product.colorsWithPrice && product.colorsWithPrice.length > 0) {
      const firstColor = product.colorsWithPrice[0];
      if (firstColor.discountPercentage > 0) return firstColor.discountPercentage;
    }
    
    return 0;
  }, []);

  // Get the first available variant for adding to cart
  const getFirstAvailableVariant = useCallback((product) => {
    let selectedColor = null;
    let selectedSize = null;
    let selectedVariant = null;
    let price = 0;
    let productImage = null;
    
    // Check colorsWithPrice array
    if (product.colorsWithPrice && product.colorsWithPrice.length > 0) {
      for (const color of product.colorsWithPrice) {
        if (color.quantityConfig?.quantities && color.quantityConfig.quantities.length > 0) {
          const inStockSize = color.quantityConfig.quantities.find(
            sizeConfig => sizeConfig.inStock === true && sizeConfig.quantity > 0
          );
          
          if (inStockSize) {
            selectedColor = {
              name: color.name,
              value: color.value,
              hexCode: color.hexCode,
              price: inStockSize.price || color.price
            };
            selectedSize = {
              value: inStockSize.size?.value || inStockSize.size,
              displayText: inStockSize.displayText
            };
            selectedVariant = inStockSize;
            price = inStockSize.price || color.price;
            
            if (color.images && color.images.length > 0) {
              productImage = color.images.find(img => img.isPrimary)?.url || color.images[0]?.url;
            }
            break;
          }
        }
      }
    }
    
    // If no color found, check colors.availableColors
    if (!selectedColor && product.colors?.availableColors && product.colors.availableColors.length > 0) {
      for (const color of product.colors.availableColors) {
        if (color.quantityConfig?.quantities && color.quantityConfig.quantities.length > 0) {
          const inStockSize = color.quantityConfig.quantities.find(
            sizeConfig => sizeConfig.inStock === true && sizeConfig.quantity > 0
          );
          
          if (inStockSize) {
            selectedColor = {
              name: color.name,
              value: color.value,
              hexCode: color.hexCode,
              price: inStockSize.price || color.price
            };
            selectedSize = {
              value: inStockSize.size?.value || inStockSize.size,
              displayText: inStockSize.displayText
            };
            selectedVariant = inStockSize;
            price = inStockSize.price || color.price;
            
            if (color.images && color.images.length > 0) {
              productImage = color.images.find(img => img.isPrimary)?.url || color.images[0]?.url;
            }
            break;
          }
        }
      }
    }
    
    return { selectedColor, selectedSize, selectedVariant, price, productImage };
  }, []);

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

  // Handle add to cart
  const handleAddToCart = useCallback(async (product) => {
    if (addingToCart[product._id]) return;
    
    if (!isProductInStock(product)) {
      Alert.alert('Out of Stock', 'This product is currently out of stock.');
      return;
    }
    
    setAddingToCart(prev => ({ ...prev, [product._id]: true }));
    
    try {
      const { selectedColor, selectedSize, selectedVariant, price, productImage } = 
        getFirstAvailableVariant(product);
      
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
        price: price || product.priceRange?.min || 0,
        comparePrice: selectedColor?.comparePrice || null,
        sku: selectedVariant?.sku || product.sku,
        images: productImage ? [{ url: productImage }] : [],
        productData: product,
        variant: selectedVariant
      };
      
      const result = await dispatch(addToCart(cartData)).unwrap();
      
      if (result?.success) {
        Alert.alert(
          'Added to Cart!',
          `${product.name} has been added to your cart.`,
          [
            { text: 'Continue Shopping', style: 'cancel' },
            { text: 'View Cart', onPress: () => navigation.navigate('Cart') }
          ]
        );
      } else {
        throw new Error(result?.message || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      Alert.alert('Error', error.message || 'Failed to add item to cart.');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product._id]: false }));
    }
  }, [dispatch, navigation, addingToCart, isProductInStock, getFirstAvailableVariant]);

  // Handle add all to cart
  const handleAddAllToCart = useCallback(async () => {
    if (wishlist.length === 0) return;
    
    const inStockItems = wishlist.filter(item => isProductInStock(item));
    
    if (inStockItems.length === 0) {
      Alert.alert('Out of Stock', 'No items in your wishlist are currently in stock.');
      return;
    }
    
    Alert.alert(
      'Add All to Cart',
      `Add ${inStockItems.length} in-stock item(s) to your cart?${inStockItems.length < wishlist.length ? ` (${wishlist.length - inStockItems.length} item(s) are out of stock)` : ''}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add All',
          onPress: async () => {
            let successCount = 0;
            let failCount = 0;
            
            for (const product of inStockItems) {
              try {
                const { selectedColor, selectedSize, selectedVariant, price } = 
                  getFirstAvailableVariant(product);
                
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
                  price: price || product.priceRange?.min || 0,
                  images: [],
                  productData: product,
                  variant: selectedVariant
                };
                
                await dispatch(addToCart(cartData)).unwrap();
                successCount++;
              } catch (error) {
                console.error('Failed to add product:', product.name, error);
                failCount++;
              }
            }
            
            if (successCount > 0) {
              Alert.alert(
                'Items Added',
                `${successCount} item(s) added to cart${failCount > 0 ? `, ${failCount} item(s) failed` : ''}.`,
                [
                  { text: 'Continue Shopping', style: 'cancel' },
                  { text: 'View Cart', onPress: () => navigation.navigate('Cart') }
                ]
              );
            } else if (failCount > 0) {
              Alert.alert('Error', 'Failed to add items to cart.');
            }
          },
        },
      ]
    );
  }, [wishlist, dispatch, navigation, isProductInStock, getFirstAvailableVariant]);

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
              Alert.alert('Success', `${selectedItems.length} item(s) removed`);
            } catch (error) {
              Alert.alert('Error', 'Failed to remove some items');
            }
          },
        },
      ]
    );
  }, [dispatch, selectedItems]);

  // Toggle selection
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
    if (fetchPaymentCards) await fetchPaymentCards();
    setTimeout(() => setRefreshing(false), 1000);
  }, [dispatch, fetchPaymentCards]);

  // Navigate to product detail (FIXED: correct screen name is 'ProductDetail' not 'ProductDetails')
  const navigateToProduct = useCallback((productId) => {
    navigation.navigate('ProductDetail', { productId });
  }, [navigation]);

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
        onPress={() => navigation.navigate('Home')}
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
    
    console.log('Rendering item:', item.name, 'Image:', productImage, 'Price:', price);
    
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
        
        <Image 
          source={{ uri: productImage }} 
          style={styles.productImage}
          onError={() => console.log('Image failed to load:', productImage)}
        />
        
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>
          
          <View style={styles.priceContainer}>
            <Text style={[styles.currentPrice, !inStock && styles.outOfStockPrice]}>
              {price}
            </Text>
            {discount > 0 && inStock && (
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
              onPress={() => handleAddToCart(item)}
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

  // Footer component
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