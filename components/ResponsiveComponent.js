// Example Component using responsive sizes
import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { sizes, responsiveHeight, responsiveWidth } from '../../utils/responsive';
import { useResponsive } from '../../hooks/useResponsive';

const ResponsiveComponent = () => {
  const { isSmallDevice, isTablet, dimensions } = useResponsive();

  return (
    <View style={styles.container}>
      {/* Using predefined sizes */}
      <View style={[styles.card, { 
        height: sizes.cardHeight,
        width: sizes.cardWidth 
      }]}>
        <Text style={[styles.title, { fontSize: sizes.fontSize.xl }]}>
          Responsive Card
        </Text>
        
        {/* Conditional rendering based on device */}
        {isTablet && (
          <Text style={styles.tabletText}>
            Tablet specific content
          </Text>
        )}
        
        {/* Dynamic height/width */}
        <View style={{
          height: responsiveHeight(100, 120, 140, 160),
          width: responsiveWidth(200, 250, 300, 400),
        }}>
          <TextInput 
            style={[styles.input, { height: sizes.inputHeight }]}
            placeholder="Enter text"
          />
        </View>
        
        <TouchableOpacity 
          style={[styles.button, { height: sizes.buttonHeight }]}
          activeOpacity={0.8}
        >
          <Text style={[styles.buttonText, { fontSize: sizes.fontSize.md }]}>
            Submit
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Debug info (optional) */}
      {__DEV__ && (
        <View style={styles.debug}>
          <Text>Device Width: {dimensions.width}</Text>
          <Text>Device Height: {dimensions.height}</Text>
          <Text>Is Small: {isSmallDevice ? 'Yes' : 'No'}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: sizes.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: sizes.spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: sizes.spacing.sm,
    marginBottom: sizes.spacing.md,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
  tabletText: {
    fontSize: 18,
    color: 'blue',
    marginBottom: 10,
  },
  debug: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 5,
    borderRadius: 5,
  },
});

export default ResponsiveComponent;