import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

const ProductCard = ({ product, onPress }) => {
  // Safe destructuring with default values
  const {
    name = 'Product',
    priceRange = null,
    displayPrice = null,
    colorsWithPrices = [],
    primaryImage = null,
    ratings = null,
    isFeatured = false,
    comparePrice = null,
  } = product || {};

  // Extract the primary image URL
  const getImageUrl = () => {
    // First try primaryImage
    if (primaryImage && primaryImage.url) {
      return primaryImage.url;
    }
    // Then try colorsWithPrices first color's first image
    if (colorsWithPrices && colorsWithPrices.length > 0 && colorsWithPrices[0].images && colorsWithPrices[0].images.length > 0) {
      return colorsWithPrices[0].images[0].url;
    }
    // Fallback to placeholder
    return 'https://via.placeholder.com/300';
  };

  // Get the price display
  const getPriceDisplay = () => {
    if (displayPrice) {
      return displayPrice;
    }
    if (priceRange && priceRange.display) {
      return priceRange.display;
    }
    if (colorsWithPrices && colorsWithPrices.length > 0) {
      const minPrice = Math.min(...colorsWithPrices.map(c => c.price || 0));
      const maxPrice = Math.max(...colorsWithPrices.map(c => c.price || 0));
      if (minPrice === maxPrice) {
        return `$${minPrice.toFixed(2)}`;
      }
      return `$${minPrice.toFixed(2)} - $${maxPrice.toFixed(2)}`;
    }
    return '$0.00';
  };

  // Get compare price if available
  const getComparePrice = () => {
    if (comparePrice) {
      return comparePrice;
    }
    if (colorsWithPrices && colorsWithPrices.length > 0) {
      const firstColor = colorsWithPrices[0];
      if (firstColor.comparePrice) {
        return firstColor.comparePrice;
      }
    }
    return null;
  };

  // Calculate discount percentage
  const getDiscountPercentage = () => {
    const currentPrice = getPriceDisplay();
    const compare = getComparePrice();
    
    if (compare && currentPrice) {
      // Extract numeric price from display string
      const priceMatch = currentPrice.match(/\d+(?:\.\d+)?/);
      const compareMatch = String(compare).match(/\d+(?:\.\d+)?/);
      
      if (priceMatch && compareMatch) {
        const priceNum = parseFloat(priceMatch[0]);
        const compareNum = parseFloat(compareMatch[0]);
        if (compareNum > priceNum) {
          return Math.round(((compareNum - priceNum) / compareNum) * 100);
        }
      }
    }
    return 0;
  };

  // Get rating average
  const getRatingAverage = () => {
    if (ratings && ratings.average) {
      return ratings.average;
    }
    return 0;
  };

  // Get rating count
  const getRatingCount = () => {
    if (ratings && ratings.count) {
      return ratings.count;
    }
    return 0;
  };

  const imageUrl = getImageUrl();
  const price = getPriceDisplay();
  const compare = getComparePrice();
  const discountPercentage = getDiscountPercentage();
  const ratingAverage = getRatingAverage();
  const ratingCount = getRatingCount();

  // Safe price formatting function
  const formatPrice = (value) => {
    if (!value && value !== 0) return '0.00';
    return typeof value === 'number' ? value.toFixed(2) : String(value);
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
        {isFeatured && (
          <View style={styles.featuredBadge}>
            <Icon name="star" size={12} color={colors.white} />
            <Text style={styles.featuredText}>Featured</Text>
          </View>
        )}
        {discountPercentage > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discountPercentage}%</Text>
          </View>
        )}
      </View>
      
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>{name}</Text>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>{price}</Text>
          {compare && (
            <Text style={styles.comparePrice}>${formatPrice(compare)}</Text>
          )}
        </View>
        
        <View style={styles.ratingContainer}>
          <Icon name="star" size={14} color="#FFB800" />
          <Text style={styles.rating}>
            {ratingAverage.toFixed(1)} ({ratingCount})
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: cardWidth,
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: cardWidth,
    backgroundColor: colors.gray100,
  },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.error,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  discountText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  details: {
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 4,
    height: 40,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginRight: 8,
  },
  comparePrice: {
    fontSize: 14,
    color: colors.gray400,
    textDecorationLine: 'line-through',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    color: colors.gray500,
    marginLeft: 4,
  },
});

export default ProductCard;