// App.js - Simplified Version
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { StripeProvider } from '@stripe/stripe-react-native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { isSmallDevice, isTablet, sizes,isLargeDevice } from './utils/responsive'; // Import responsive utilities
import AppNavigator from './navigation/AppNavigator';
import { store, persistor } from './store/store';
import { colors } from './constants/colors';
import { fetchCart } from './store/redux/cartSlice';
import {
  getProfile,
  selectIsAuthenticated,
  checkAuthStatus,
} from './store/redux/authSlice';
import { fetchCompany } from './store/redux/companySlice';
const STRIPE_PUBLIC_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLIC_KEY || 'pk_test_...';

// Loading Screen Component
const LoadingScreen = ({ message = 'Loading...' }) => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={colors.primary} />
    <Text style={styles.loadingText}>{message}</Text>
  </View>
);

// Main App Content
const AppContent = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const dispatch = useDispatch();
  const [isReady, setIsReady] = useState(false);

  // Initialize auth on mount
  useEffect(() => {
    const initialize = async () => {
      await dispatch(checkAuthStatus());
      setIsReady(true);
    };
    initialize();
  }, [dispatch]);

  // Load user data when authenticated
  useEffect(() => {
    if (isAuthenticated && isReady) {
      dispatch(getProfile());
      dispatch(fetchCart());
      dispatch(fetchCompany())
    }
  }, [isAuthenticated, isReady, dispatch]);

  if (!isReady) {
    return <LoadingScreen message="Initializing..." />;
  }

  return <AppNavigator />;
};

// Main App Component
export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <PersistGate loading={<LoadingScreen message="Loading saved data..." />} persistor={persistor}>
          <StripeProvider publishableKey={STRIPE_PUBLIC_KEY}>
            <NavigationContainer>
              <StatusBar style="auto"   hidden={isSmallDevice && false} />
              <AppContent />
            </NavigationContainer>
          </StripeProvider>
        </PersistGate>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
});