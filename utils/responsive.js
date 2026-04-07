// utils/responsive.js
import { Dimensions, Platform, PixelRatio } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Device size thresholds
const SMALL_DEVICE_WIDTH = 375; // iPhone SE, 6, 7, 8
const MEDIUM_DEVICE_WIDTH = 414; // iPhone Plus models
const LARGE_DEVICE_WIDTH = 768; // iPad Mini
const XLARGE_DEVICE_WIDTH = 1024; // iPad Pro

// Check device type
export const isSmallDevice = screenWidth <= SMALL_DEVICE_WIDTH;
export const isMediumDevice = screenWidth > SMALL_DEVICE_WIDTH && screenWidth <= MEDIUM_DEVICE_WIDTH;
export const isLargeDevice = screenWidth > MEDIUM_DEVICE_WIDTH && screenWidth <= LARGE_DEVICE_WIDTH;
export const isXLargeDevice = screenWidth > LARGE_DEVICE_WIDTH;
export const isTablet = screenWidth >= LARGE_DEVICE_WIDTH;

// Responsive height based on device size
export const responsiveHeight = (small, medium, large, xlarge) => {
  if (isSmallDevice) return small;
  if (isMediumDevice) return medium;
  if (isLargeDevice) return large;
  return xlarge || large;
};

// Responsive width based on device size
export const responsiveWidth = (small, medium, large, xlarge) => {
  if (isSmallDevice) return small;
  if (isMediumDevice) return medium;
  if (isLargeDevice) return large;
  return xlarge || large;
};

// Scale based on screen width (for fonts, padding, margins)
const scale = screenWidth / 375; // 375 is baseline (iPhone SE)

export const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  }
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Responsive sizes for common elements
export const sizes = {
  // Buttons
  buttonHeight: responsiveHeight(44, 48, 52, 56),
  buttonWidth: responsiveWidth(200, 220, 240, 280),
  
  // Input fields
  inputHeight: responsiveHeight(40, 44, 48, 52),
  
  // Images
  avatarSize: responsiveHeight(40, 44, 48, 56),
  productImageHeight: responsiveHeight(200, 220, 240, 300),
  productImageWidth: responsiveWidth(160, 180, 200, 250),
  
  // Cards
  cardHeight: responsiveHeight(120, 130, 140, 160),
  cardWidth: responsiveWidth(300, 320, 350, 400),
  
  // Headers
  headerHeight: responsiveHeight(60, 64, 68, 72),
  
  // Tab Bar
  tabBarHeight: responsiveHeight(49, 53, 57, 65),
  
  // Margins and Paddings
  spacing: {
    xs: responsiveHeight(4, 5, 6, 8),
    sm: responsiveHeight(8, 10, 12, 16),
    md: responsiveHeight(12, 14, 16, 20),
    lg: responsiveHeight(16, 18, 20, 24),
    xl: responsiveHeight(20, 24, 28, 32),
    xxl: responsiveHeight(24, 28, 32, 40),
  },
  
  // Font sizes
  fontSize: {
    xs: normalize(12),
    sm: normalize(14),
    md: normalize(16),
    lg: normalize(18),
    xl: normalize(20),
    xxl: normalize(24),
    xxxl: normalize(32),
  },
};

// Get current device info
export const deviceInfo = {
  width: screenWidth,
  height: screenHeight,
  isSmallDevice,
  isMediumDevice,
  isLargeDevice,
  isXLargeDevice,
  isTablet,
  isPortrait: screenHeight > screenWidth,
  isLandscape: screenWidth > screenHeight,
};