// hooks/useResponsive.js
import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';
import { deviceInfo, sizes, responsiveHeight, responsiveWidth } from '../utils/responsive';

export const useResponsive = () => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    
    return () => subscription?.remove();
  }, []);

  return {
    dimensions,
    isSmallDevice: dimensions.width <= 375,
    isMediumDevice: dimensions.width > 375 && dimensions.width <= 414,
    isLargeDevice: dimensions.width > 414 && dimensions.width <= 768,
    isTablet: dimensions.width >= 768,
    responsiveHeight: (small, medium, large, xlarge) => {
      if (dimensions.width <= 375) return small;
      if (dimensions.width <= 414) return medium;
      if (dimensions.width <= 768) return large;
      return xlarge || large;
    },
    responsiveWidth: (small, medium, large, xlarge) => {
      if (dimensions.width <= 375) return small;
      if (dimensions.width <= 414) return medium;
      if (dimensions.width <= 768) return large;
      return xlarge || large;
    },
    sizes,
  };
};