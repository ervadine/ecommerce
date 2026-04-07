// screens/ProductDetailScreen.js - Fixed review submission with proper modal closing
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import ImageViewer from 'react-native-image-zoom-viewer';
import { colors } from '../constants/colors';
import { 
  getProduct, 
  selectCurrentProduct, 
  selectLoading, 
  selectError,
  clearCurrentProduct 
} from '../store/redux/productSlice';
import { addToCart, selectCartLoading } from '../store/redux/cartSlice';
import styles from '../styles/productDetailStyles';
import { useUserProfile } from '../hooks/useUserProfile';
import {
  createReview,
  updateReview,
  clearSuccess,
  clearError,
  clearCurrentReview,
  fetchProductReviews,
  deleteReview,
  selectReviewsCreating,
  selectReviewsUpdating,
  selectReviewsDeleting,
  selectReviewsError,
  selectReviewsSuccess,
   selectProductReviewStats
} from '../store/redux/reviewSlice';

const { width } = Dimensions.get('window');

const ProductDetailScreen = ({ navigation, route }) => {
  const {
    addToWishlist,
    isInWishlist,
    removeFromWishlist,
  } = useUserProfile();

  const dispatch = useDispatch();
  const { productId } = route.params;
  const [refreshing, setRefreshing] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Redux state
  const product = useSelector(selectCurrentProduct);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  const cartLoading = useSelector(selectCartLoading);
  
  // Local state for wishlist button to force re-render
  const [wishlistStatus, setWishlistStatus] = useState(false);
  
  // Review state
  const [productReviews, setProductReviews] = useState(null);
  const reviewsCreating = useSelector(selectReviewsCreating);
  const reviewsUpdating = useSelector(selectReviewsUpdating);
  const reviewsDeleting = useSelector(selectReviewsDeleting);
  const reviewsError = useSelector(selectReviewsError);
  const reviewsSuccess = useSelector(selectReviewsSuccess);
  const reviewStats = useSelector(state => selectProductReviewStats(state, productId));
  // Local state
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isSelectedVariantAvailable, setIsSelectedVariantAvailable] = useState(false);
  const [selectedVariantStock, setSelectedVariantStock] = useState(0);

  // Review modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [editingReview, setEditingReview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Clear previous product data when productId changes
  useEffect(() => {
    dispatch(clearCurrentProduct());
    setSelectedSize(null);
    setSelectedColor(null);
    setQuantity(1);
    setActiveImageIndex(0);
    setIsSelectedVariantAvailable(false);
    setSelectedVariantStock(0);
    setImageModalVisible(false);
    setProductReviews(null); // Clear reviews when product changes
  }, [productId, dispatch]);
  
  // Update wishlist status when component mounts or productId changes
  useEffect(() => {
    const checkWishlistStatus = async () => {
      const status = await isInWishlist(productId);
      setWishlistStatus(status);
    };
    checkWishlistStatus();
  }, [productId, isInWishlist, product]);
  
  // Single function to fetch product data
  const fetchProduct = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    
    try {
      await dispatch(getProduct(productId)).unwrap();
    } catch (error) {
      console.error('Failed to fetch product:', error);
    } finally {
      if (showRefresh) setRefreshing(false);
    }
  }, [dispatch, productId]);
  
  // Fetch product reviews
  const fetchReviews = useCallback(async () => {
    try {
      console.log('🔄 Fetching reviews for product:', productId);
      const result = await dispatch(fetchProductReviews({ 
        productId, 
        params: { page: 1, limit: 10 } 
      })).unwrap();
      console.log('✅ Fetch reviews result:', result);
      setProductReviews(result);
      return result;
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      return null;
    }
  }, [dispatch, productId]);
  
  // Initial load
  useEffect(() => {
    if (productId) {
      fetchProduct(true);
      fetchReviews();
    }
  }, [productId, fetchProduct, fetchReviews]);
  
useFocusEffect(
  useCallback(() => {
    fetchProduct(false);
    fetchReviews();

    return () => {};
  }, [productId]) // ✅ ONLY depend on productId
);


  
  // Handle errors
  useEffect(() => {
    if (reviewsError) {
      Alert.alert('Error', reviewsError);
      dispatch(clearError());
      setIsSubmitting(false);
    }
  }, [reviewsError, dispatch]);
  
  // Clear review modal state when unmounting
  useEffect(() => {
    return () => {
      dispatch(clearSuccess());
      dispatch(clearError());
      dispatch(clearCurrentReview());
    };
  }, [dispatch]);
  
  // Get available colors with stock info
  const getAvailableColors = useCallback(() => {
    if (!product) return [];
    
    if (product.colorsWithPrices && product.colorsWithPrices.length > 0) {
      return product.colorsWithPrices;
    }
    
    if (product.colors?.availableColors) {
      return product.colors.availableColors;
    }
    
    return [];
  }, [product]);
  
  // Get available sizes
  const getAvailableSizes = useCallback(() => {
    if (!product) return [];
    if (product.sizeConfig?.availableSizes) {
      return product.sizeConfig.availableSizes;
    }
    return [];
  }, [product]);
  
  // Get all images based on selected color
  const getAllImages = useCallback(() => {
    if (!product) return [];
    
    const images = [];
    
    if (selectedColor && selectedColor.images && selectedColor.images.length > 0) {
      images.push(...selectedColor.images);
    } else {
      const availableColors = getAvailableColors();
      availableColors.forEach(color => {
        if (color.images && color.images.length > 0) {
          images.push(...color.images);
        }
      });
      
      if (product.primaryImage && !images.some(img => img.url === product.primaryImage.url)) {
        images.unshift(product.primaryImage);
      }
      
      if (product.images && product.images.length > 0) {
        images.push(...product.images);
      }
    }
    
    const uniqueImages = images.filter((img, index, self) => 
      index === self.findIndex(i => i.url === img.url)
    );
    
    if (uniqueImages.length === 0) {
      return [{ url: 'https://via.placeholder.com/300x300/F2F2F7/8E8E93?text=No+Image' }];
    }
    
    return uniqueImages;
  }, [product, selectedColor, getAvailableColors]);
  
  // Get selected variant details and check availability
  const getSelectedVariantDetails = useCallback(() => {
    if (!product || !selectedColor || !selectedSize) {
      return { isAvailable: false, stock: 0, price: null, sku: null };
    }
    
    const variant = product.variants?.find(v => 
      v.color?.value === selectedColor.value && 
      v.size?.value === selectedSize.value
    );
    
    if (variant) {
      const isAvailable = variant.quantity > 0;
      return {
        isAvailable,
        stock: variant.quantity,
        price: variant.price,
        sku: variant.sku,
        variant
      };
    }
    
    const colorData = product.colorsWithPrices?.find(c => c.value === selectedColor.value);
    if (colorData?.quantityConfig?.quantities) {
      const sizeConfig = colorData.quantityConfig.quantities.find(
        q => q.size?.value === selectedSize.value
      );
      if (sizeConfig) {
        const isAvailable = sizeConfig.inStock && sizeConfig.quantity > 0;
        return {
          isAvailable,
          stock: sizeConfig.quantity || 0,
          price: sizeConfig.price || colorData.price,
          sku: sizeConfig.sku,
          variant: sizeConfig
        };
      }
    }
    
    return { isAvailable: false, stock: 0, price: null, sku: null };
  }, [product, selectedColor, selectedSize]);
  
  // Update availability when selection changes
  useEffect(() => {
    const { isAvailable, stock } = getSelectedVariantDetails();
    setIsSelectedVariantAvailable(isAvailable);
    setSelectedVariantStock(stock);
    
    if (quantity > stock && stock > 0) {
      setQuantity(stock);
    } else if (quantity < 1) {
      setQuantity(1);
    }
  }, [selectedColor, selectedSize, getSelectedVariantDetails, quantity]);
  
  // Set default selections when product loads
  useEffect(() => {
    if (product && product._id === productId) {
      const availableColors = getAvailableColors();
      const availableSizes = getAvailableSizes();
      
      let defaultColor = null;
      let defaultSize = null;
      
      for (const color of availableColors) {
        const hasStock = color.quantityConfig?.quantities?.some(q => q.inStock && q.quantity > 0);
        if (hasStock || !color.quantityConfig) {
          defaultColor = color;
          break;
        }
      }
      
      if (!defaultColor && availableColors.length > 0) {
        defaultColor = availableColors[0];
      }
      
      setSelectedColor(defaultColor);
      
      if (defaultColor && defaultColor.quantityConfig?.quantities) {
        const availableSizeConfig = defaultColor.quantityConfig.quantities.find(
          q => q.inStock && q.quantity > 0
        );
        if (availableSizeConfig && availableSizeConfig.size) {
          defaultSize = availableSizes.find(s => s.value === availableSizeConfig.size.value);
        }
      }
      
      if (!defaultSize && availableSizes.length > 0) {
        defaultSize = availableSizes[0];
      }
      
      setSelectedSize(defaultSize);
      setQuantity(1);
      setActiveImageIndex(0);
    }
  }, [product, productId, getAvailableColors, getAvailableSizes]);
  
  // Reset active image index when color changes
  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedColor]);
  
  // Check if size is available for selected color
  const isSizeAvailable = useCallback((size) => {
    if (!selectedColor) return false;
    
    const colorData = product?.colorsWithPrices?.find(c => c.value === selectedColor.value);
    if (colorData?.quantityConfig?.quantities) {
      const sizeConfig = colorData.quantityConfig.quantities.find(
        q => q.size?.value === size.value
      );
      return sizeConfig?.inStock && sizeConfig?.quantity > 0;
    }
    
    const variant = product?.variants?.find(v => 
      v.color?.value === selectedColor.value && 
      v.size?.value === size.value
    );
    return variant?.quantity > 0;
  }, [selectedColor, product]);
  
  // Check if add to cart should be disabled
  const isAddToCartDisabled = useCallback(() => {
    if (!product) return true;
    if (cartLoading) return true;
    
    const hasColors = getAvailableColors().length > 0;
    const hasSizes = getAvailableSizes().length > 0;
    
    if (hasColors && !selectedColor) return true;
    if (hasSizes && !selectedSize) return true;
    if (hasColors && hasSizes && !isSelectedVariantAvailable) return true;
    
    return false;
  }, [product, cartLoading, selectedColor, selectedSize, isSelectedVariantAvailable, getAvailableColors, getAvailableSizes]);
  
  // Get button text
  const getButtonText = useCallback(() => {
    if (cartLoading) return 'Adding...';
    
    const hasColors = getAvailableColors().length > 0;
    const hasSizes = getAvailableSizes().length > 0;
    
    if (hasColors && !selectedColor) return 'Select Color';
    if (hasSizes && !selectedSize) return 'Select Size';
    if (hasColors && hasSizes && !isSelectedVariantAvailable) return 'Out of Stock';
    
    return 'Add to Cart';
  }, [cartLoading, selectedColor, selectedSize, isSelectedVariantAvailable, getAvailableColors, getAvailableSizes]);
  
  // Show warning
  const showWarning = useCallback((title, message) => {
    Alert.alert(title, message, [{ text: 'OK' }]);
  }, []);
  
  // Handle add to cart
  const handleAddToCart = useCallback(async () => {
    if (isAddToCartDisabled()) {
      const hasColors = getAvailableColors().length > 0;
      const hasSizes = getAvailableSizes().length > 0;
      
      if (hasColors && !selectedColor) {
        showWarning('Selection Required', 'Please select a color before adding to cart.');
      } else if (hasSizes && !selectedSize) {
        showWarning('Selection Required', 'Please select a size before adding to cart.');
      } else if (hasColors && hasSizes && !isSelectedVariantAvailable) {
        showWarning('Out of Stock', 'This combination is currently out of stock. Please select another size or color.');
      }
      return;
    }
    
    const { price, sku, variant } = getSelectedVariantDetails();
    
    const cartData = {
      productId: product._id,
      productName: product.name,
      selectedColor: selectedColor ? {
        name: selectedColor.name,
        value: selectedColor.value,
        hexCode: selectedColor.hexCode,
        price: selectedColor.price
      } : null,
      selectedSize: selectedSize ? {
        value: selectedSize.value,
        displayText: selectedSize.displayText
      } : null,
      quantity,
      price: price || selectedColor?.price || product.price,
      comparePrice: selectedColor?.comparePrice || product.comparePrice,
      sku: sku || product.sku,
      images: selectedColor?.images || product.images || [],
      productData: product,
      variant: variant
    };
    
    try {
      await dispatch(addToCart(cartData)).unwrap();
      const colorText = selectedColor ? ` in ${selectedColor.name}` : '';
      const sizeText = selectedSize ? `, Size: ${selectedSize.displayText || selectedSize.value}` : '';
      Alert.alert('Success!', `Added ${quantity} ${product.name}${colorText}${sizeText} to cart!`);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      Alert.alert('Error', 'Failed to add item to cart. Please try again.');
    }
  }, [product, selectedColor, selectedSize, quantity, dispatch, isAddToCartDisabled, getSelectedVariantDetails, getAvailableColors, getAvailableSizes, isSelectedVariantAvailable, showWarning]);
  
  // Handle add to wishlist
  const handleAddToWishlist = useCallback(async () => {
    try {
      await addToWishlist(productId);
      setWishlistStatus(true);
      Alert.alert('Success', 'Product added to wishlist!');
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      Alert.alert('Error', error?.message || 'Failed to add to wishlist. Please try again.');
    }
  }, [addToWishlist, productId]);
  
  // Handle remove from wishlist
  const handleRemoveFromWishlist = useCallback(async () => {
    try {
      await removeFromWishlist(productId);
      setWishlistStatus(false);
      Alert.alert('Success', 'Product removed from wishlist!');
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      Alert.alert('Error', error?.message || 'Failed to remove from wishlist. Please try again.');
    }
  }, [removeFromWishlist, productId]);
  
  // Check if product is in wishlist
  const productInWishlist = useCallback(() => {
    return wishlistStatus;
  }, [wishlistStatus]);
  
  // Get current price
  const getCurrentPrice = useCallback(() => {
    if (!product) return 0;
    const { price } = getSelectedVariantDetails();
    if (price) return price;
    if (selectedColor?.price) return selectedColor.price;
    return product.price || 0;
  }, [product, selectedColor, getSelectedVariantDetails]);
  
  // Get selected variant info for display
  const getSelectedVariantInfo = useCallback(() => {
    if (!isSelectedVariantAvailable && selectedColor && selectedSize) {
      return (
        <View style={styles.outOfStockWarning}>
          <Icon name="alert-circle-outline" size={16} color={colors.error} />
          <Text style={styles.outOfStockText}>
            This combination is out of stock. Please select another size or color.
          </Text>
        </View>
      );
    }
    if (selectedVariantStock > 0 && selectedVariantStock < 10) {
      return (
        <View style={styles.lowStockWarning}>
          <Icon name="information-circle-outline" size={16} color="#FF9800" />
          <Text style={styles.lowStockText}>
            Only {selectedVariantStock} left in stock!
          </Text>
        </View>
      );
    }
    return null;
  }, [isSelectedVariantAvailable, selectedColor, selectedSize, selectedVariantStock]);
  
  // Review Handlers
  const handleOpenReviewModal = (review = null) => {
    if (review) {
      setEditingReview(review);
      setRating(review.rating);
      setReviewTitle(review.title || '');
      setReviewComment(review.comment);
    } else {
      setEditingReview(null);
      setRating(0);
      setReviewTitle('');
      setReviewComment('');
    }
    setShowReviewModal(true);
  };
  

const handleSubmitReview = async () => {
  if (rating === 0) {
    Alert.alert('Error', 'Please select a rating');
    return;
  }

  if (!reviewComment.trim()) {
    Alert.alert('Error', 'Please enter your review');
    return;
  }

  if (isSubmitting) return;

  setIsSubmitting(true);

  const reviewData = {
    rating,
    title: reviewTitle.trim(),
    comment: reviewComment.trim(),
  };

  try {
    if (editingReview) {
      await dispatch(updateReview({
        reviewId: editingReview._id,
        reviewData
      })).unwrap();
    } else {
      await dispatch(createReview({ productId, reviewData })).unwrap();
    }

    // ✅ CLOSE + RESET FIRST
    setShowReviewModal(false);
    resetReviewForm();

    // ✅ CLEAR SUCCESS IMMEDIATELY (important)
    dispatch(clearSuccess());

    // ✅ FETCH ONCE ONLY
    await fetchReviews();

    Alert.alert(
      'Success',
      editingReview ? 'Review updated successfully!' : 'Review submitted successfully!'
    );

  } catch (error) {
    Alert.alert('Error', error.message || 'Failed to submit review.');
  } finally {
    setIsSubmitting(false);
  }
};
  
  const handleDeleteReview = (reviewId) => {
    Alert.alert(
      'Delete Review',
      'Are you sure you want to delete this review?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteReview(reviewId)).unwrap();
              await fetchReviews();
              Alert.alert('Success', 'Review deleted successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete review. Please try again.');
            }
          }
        }
      ]
    );
  };
  
  const resetReviewForm = () => {
    setRating(0);
    setReviewTitle('');
    setReviewComment('');
    setEditingReview(null);
    setIsSubmitting(false);
  };
  
  // Render Star Rating
  const renderStars = (ratingValue, interactive = false, onRatingChange = null) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => interactive && onRatingChange && onRatingChange(i)}
          disabled={!interactive}
        >
          <Icon
            name={i <= ratingValue ? 'star' : 'star-outline'}
            size={24}
            color={i <= ratingValue ? '#FFB800' : colors.gray400}
            style={styles.starIcon}
          />
        </TouchableOpacity>
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };
  
  // Render Reviews Section
  const renderReviewsSection = () => {
    // Safely access reviews and pagination with fallbacks
    const reviewsList = productReviews?.reviews || [];
    const totalCount = productReviews?.totalReviews || 0;
    const isLoading = !productReviews && !reviewsError;
    
    console.log('📝 Rendering reviews section');
    console.log('📝 reviewsList length:', reviewsList.length);
    console.log('📝 totalCount:', totalCount);
    
    if (isLoading && reviewsList.length === 0) {
      return (
        <View style={styles.section}>
          <View style={styles.reviewHeader}>
            <Text style={styles.sectionTitle}>Customer Reviews</Text>
            <TouchableOpacity onPress={() => handleOpenReviewModal()}>
              <Text style={styles.writeReviewLink}>Write a Review</Text>
            </TouchableOpacity>
          </View>
          <ActivityIndicator size="small" color={colors.primary} style={styles.reviewsLoader} />
        </View>
      );
    }
    
    return (
      <View style={styles.section}>
        <View style={styles.reviewHeader}>
          <Text style={styles.sectionTitle}>
            Customer Reviews ({totalCount})
          </Text>
          <TouchableOpacity onPress={() => handleOpenReviewModal()}>
            <Text style={styles.writeReviewLink}>Write a Review</Text>
          </TouchableOpacity>
        </View>
        
        {product?.ratings?.average > 0 && (
          <View style={styles.reviewSummary}>
            <Text style={styles.reviewSummaryRating}>{product.ratings.average?.toFixed(1)}</Text>
            <View>
              {renderStars(product.ratings.average || 0)}
              <Text style={styles.reviewSummaryCount}>
                Based on {product.ratings.count || 0} reviews
              </Text>
            </View>
          </View>
        )}
        
        {reviewsList.length === 0 ? (
          <View style={styles.emptyReviews}>
            <Icon name="chatbubble-outline" size={48} color={colors.gray400} />
            <Text style={styles.emptyReviewsText}>No reviews yet</Text>
            <Text style={styles.emptyReviewsSubtext}>Be the first to review this product</Text>
          </View>
        ) : (
          <>
            {reviewsList.slice(0, 3).map((review) => (
              <View key={review._id} style={styles.reviewItem}>
                <View style={styles.reviewItemHeader}>
                  <View style={styles.reviewUserInfo}>
                    <Icon name="person-circle-outline" size={40} color={colors.gray400} />
                    <View>
                      <Text style={styles.reviewUserName}>
                        {review.user?.firstName ? `${review.user.firstName} ${review.user.lastName || ''}` : (review.user?.name || 'Anonymous User')}
                      </Text>
                      <Text style={styles.reviewDate}>
                        {new Date(review.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  {renderStars(review.rating)}
                </View>
                {review.title && (
                  <Text style={styles.reviewTitle}>{review.title}</Text>
                )}
                <Text style={styles.reviewComment}>{review.comment}</Text>
                <View style={styles.reviewActions}>
                  <TouchableOpacity
                    onPress={() => handleOpenReviewModal(review)}
                    style={styles.reviewActionButton}
                  >
                    <Icon name="create-outline" size={18} color={colors.primary} />
                    <Text style={styles.reviewActionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteReview(review._id)}
                    style={styles.reviewActionButton}
                  >
                    <Icon name="trash-outline" size={18} color={colors.error} />
                    <Text style={[styles.reviewActionText, { color: colors.error }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            
            {reviewsList.length > 3 && (
              <TouchableOpacity
                style={styles.viewAllReviewsButton}
                onPress={() => {
                  navigation.navigate('AllReviews', { productId, productName: product.name });
                }}
              >
                <Text style={styles.viewAllReviewsText}>View All Reviews ({reviewsList.length - 3} more)</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    );
  };
  
  // Render Review Modal - FIXED: Better handling of submitting state
  const renderReviewModal = () => {
    const submitting = isSubmitting || reviewsCreating || reviewsUpdating;
    
    return (
      <Modal
        visible={showReviewModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          if (!submitting) {
            setShowReviewModal(false);
            resetReviewForm();
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingReview ? 'Edit Review' : 'Write a Review'}
              </Text>
              {!submitting && (
                <TouchableOpacity onPress={() => {
                  setShowReviewModal(false);
                  resetReviewForm();
                }}>
                  <Icon name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
              )}
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalBody}>
                <Text style={styles.modalLabel}>Rating *</Text>
                {renderStars(rating, !submitting, setRating)}
                
                <Text style={styles.modalLabel}>Title (Optional)</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Summarize your experience"
                  value={reviewTitle}
                  onChangeText={setReviewTitle}
                  maxLength={100}
                  editable={!submitting}
                />
                
                <Text style={styles.modalLabel}>Review *</Text>
                <TextInput
                  style={[styles.modalInput, styles.modalTextArea]}
                  placeholder="Share your experience with this product..."
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  editable={!submitting}
                />
                
                <TouchableOpacity
                  style={[styles.submitReviewButton, submitting && styles.disabledButton]}
                  onPress={handleSubmitReview}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color={colors.white} />
                  ) : (
                    <Text style={styles.submitReviewText}>
                      {editingReview ? 'Update Review' : 'Submit Review'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };
  
  // Render image gallery with zoom functionality
  const renderImageGallery = useCallback(() => {
    const images = getAllImages();
    const imageUrls = images.map(img => ({ url: img.url }));
    
    return (
      <View style={styles.imageGallery}>
        <TouchableOpacity 
          activeOpacity={0.9}
          onPress={() => {
            setSelectedImageIndex(activeImageIndex);
            setImageModalVisible(true);
          }}
        >
          <Image
            source={{ uri: images[activeImageIndex]?.url }}
            style={styles.galleryImage}
            resizeMode="cover"
          />
        </TouchableOpacity>
        
        {images.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.thumbnailStrip}
            contentContainerStyle={styles.thumbnailContainer}
          >
            {images.map((image, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setActiveImageIndex(index)}
                style={[
                  styles.thumbnailButton,
                  index === activeImageIndex && styles.thumbnailButtonActive,
                ]}
              >
                <Image
                  source={{ uri: image.url }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        
        {product?.comparePrice && product.comparePrice > getCurrentPrice() && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              -{Math.round(((product.comparePrice - getCurrentPrice()) / product.comparePrice) * 100)}%
            </Text>
          </View>
        )}
        
        <Modal
          visible={imageModalVisible}
          transparent={true}
          onRequestClose={() => setImageModalVisible(false)}
        >
          <ImageViewer
            imageUrls={imageUrls}
            index={selectedImageIndex}
            onSwipeDown={() => setImageModalVisible(false)}
            enableSwipeDown={true}
            renderHeader={() => (
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setImageModalVisible(false)}
              >
                <Icon name="close" size={28} color="#fff" />
              </TouchableOpacity>
            )}
            enableZoom={true}
            zoomOutTrigger={0.5}
            saveToLocalByLongPress={false}
          />
        </Modal>
      </View>
    );
  }, [getAllImages, activeImageIndex, product, getCurrentPrice, imageModalVisible, selectedImageIndex]);
  
  // Render size selector
  const renderSizeSelector = useCallback(() => {
    const sizes = getAvailableSizes();
    if (sizes.length === 0) return null;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Size</Text>
        <View style={styles.sizeContainer}>
          {sizes.map(size => {
            const available = isSizeAvailable(size);
            const isSelected = selectedSize?.value === size.value;
            return (
              <TouchableOpacity
                key={size.value}
                style={[
                  styles.sizeButton,
                  isSelected && styles.sizeButtonSelected,
                  !available && styles.sizeButtonDisabled,
                ]}
                onPress={() => available && setSelectedSize(size)}
                disabled={!available}
              >
                <Text
                  style={[
                    styles.sizeButtonText,
                    isSelected && styles.sizeButtonTextSelected,
                    !available && styles.sizeButtonTextDisabled,
                  ]}
                >
                  {size.displayText || size.value}
                </Text>
                {!available && (
                  <Text style={styles.sizeOutOfStock}>Out</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }, [getAvailableSizes, isSizeAvailable, selectedSize]);
  
  // Render color selector
  const renderColorSelector = useCallback(() => {
    const colorsList = getAvailableColors();
    if (colorsList.length === 0) return null;
    
    const hasAvailableSizes = (color) => {
      if (color.quantityConfig?.quantities) {
        return color.quantityConfig.quantities.some(q => q.inStock && q.quantity > 0);
      }
      return true;
    };
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Color</Text>
        <View style={styles.colorContainer}>
          {colorsList.map(color => {
            const hasStock = hasAvailableSizes(color);
            const isSelected = selectedColor?.value === color.value;
            return (
              <TouchableOpacity
                key={color.value || color._id}
                style={[
                  styles.colorButton,
                  { backgroundColor: color.hexCode || '#CCCCCC' },
                  isSelected && styles.colorButtonSelected,
                  !hasStock && styles.colorButtonDisabled,
                ]}
                onPress={() => hasStock && setSelectedColor(color)}
                disabled={!hasStock}
              >
                {isSelected && (
                  <Icon name="checkmark" size={16} color="#fff" />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        {selectedColor && selectedColor.name && (
          <Text style={styles.selectedColorName}>
            Selected: {selectedColor.name}
          </Text>
        )}
      </View>
    );
  }, [getAvailableColors, selectedColor]);
  
  // Loading state
  if (loading && !product) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading product...</Text>
      </View>
    );
  }
  
  // Error state
  if (error && !product) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={styles.errorText}>Failed to load product</Text>
        <TouchableOpacity onPress={() => fetchProduct(true)}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // No product
  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="cube-outline" size={48} color={colors.gray400} />
        <Text style={styles.emptyText}>Product not found</Text>
      </View>
    );
  }
  
  // Verify product matches
  if (product._id !== productId) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading product...</Text>
      </View>
    );
  }
  
  const currentPrice = getCurrentPrice();
  const isWishlisted = productInWishlist();
  
  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              fetchProduct(true);
              fetchReviews();
            }}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {renderImageGallery()}
        
        <View style={styles.content}>
          {/* Product Info */}
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{product.name}</Text>
            
            <View style={styles.priceContainer}>
              <Text style={styles.price}>${currentPrice.toFixed(2)}</Text>
              {product.comparePrice && product.comparePrice > currentPrice && (
                <Text style={styles.comparePrice}>${product.comparePrice.toFixed(2)}</Text>
              )}
            </View>
            
            {/* {product.ratings && product.ratings.average > 0 && (
              <View style={styles.ratingContainer}>
                <Icon name="star" size={16} color="#FFB800" />
                <Text style={styles.rating}>
                  {product.ratings.average?.toFixed(1) || '0.0'} ({product.ratings.count || 0} reviews)
                </Text>
              </View>
            )} */}
          </View>
          
          {/* Stock Warning */}
          {getSelectedVariantInfo()}
          
          {/* Size Selection */}
          {renderSizeSelector()}
          
          {/* Color Selection */}
          {renderColorSelector()}
          
          {/* Quantity Selector */}
          {isSelectedVariantAvailable && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Icon name="remove" size={20} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.quantityText}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => {
                    if (selectedVariantStock > 0 && quantity < selectedVariantStock) {
                      setQuantity(quantity + 1);
                    }
                  }}
                  disabled={selectedVariantStock > 0 && quantity >= selectedVariantStock}
                >
                  <Icon name="add" size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>
              {selectedVariantStock > 0 && (
                <Text style={styles.stockInfo}>
                  {selectedVariantStock} available
                </Text>
              )}
            </View>
          )}
          
          {/* Description */}
          {product.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          )}
          
          {/* Specifications */}
          {product.specifications && product.specifications.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Specifications</Text>
              {product.specifications.map((spec, index) => (
                <View key={index} style={styles.specRow}>
                  <Text style={styles.specName}>{spec.name}:</Text>
                  <Text style={styles.specValue}>{spec.value}</Text>
                </View>
              ))}
            </View>
          )}
          
          {/* Reviews Section */}
          {renderReviewsSection()}
        </View>
      </ScrollView>
      
      {/* Bottom Bar with Wishlist and Add to Cart Buttons */}
      <View style={styles.bottomBar}>
        {/* Wishlist Button */}
        <TouchableOpacity
          style={styles.wishlistButton}
          onPress={isWishlisted ? handleRemoveFromWishlist : handleAddToWishlist}
        >
          <Icon
            name={isWishlisted ? 'heart' : 'heart-outline'}
            size={24}
            color={isWishlisted ? colors.error : colors.textPrimary}
          />
        </TouchableOpacity>
        
        {/* Add to Cart Button */}
        <TouchableOpacity 
          style={[
            styles.addToCartButton, 
            (isAddToCartDisabled() || cartLoading) && styles.addToCartButtonDisabled
          ]}
          onPress={handleAddToCart}
          disabled={isAddToCartDisabled() || cartLoading}
        >
          <Text style={styles.addToCartText}>{getButtonText()}</Text>
          {isSelectedVariantAvailable && !isAddToCartDisabled() && !cartLoading && (
            <Text style={styles.addToCartPrice}>${(currentPrice * quantity).toFixed(2)}</Text>
          )}
        </TouchableOpacity>
      </View>
      
      {/* Review Modal */}
      {renderReviewModal()}
    </View>
  );
};

export default ProductDetailScreen;