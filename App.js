// App.js
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
// StripeProvider removed from here

import AppNavigator from './navigation/AppNavigator';
import { CartProvider } from './contexts/CartContext';
import { AuthProvider } from './contexts/AuthContext';
import {
  AppErrorBoundary,
  navigationRef,
  getCurrentRoute,
} from './components/EnhancedErrorBoundary';
import { colors } from './constants/colors';

import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, persistor } from './store/store';

import { PersistGate } from 'redux-persist/integration/react';

import {
  getProfile,
  selectIsAuthenticated,
} from './store/redux/authSlice';

import * as Updates from 'expo-updates';
import Icon from 'react-native-vector-icons/Ionicons';

// ===============================
// Error Logging
// ===============================
const logErrorToService = (error, errorInfo, routeName) => {
  console.log('Error logged:', {
    error: error.toString(),
    componentStack: errorInfo?.componentStack,
    route: routeName,
    timestamp: new Date().toISOString(),
    platform: Platform.OS,
  });
};

// ===============================
// Fallback UI
// ===============================
const NavigationFallback = ({ error, resetError }) => (
  <View style={styles.fallbackContainer}>
    <Icon name="alert-circle-outline" size={64} color={colors.error} />
    <Text style={styles.fallbackTitle}>Navigation Error</Text>
    <Text style={styles.fallbackMessage}>
      There was a problem loading the app. Please try restarting.
    </Text>
    <TouchableOpacity style={styles.fallbackButton} onPress={resetError}>
      <Text style={styles.fallbackButtonText}>Restart App</Text>
    </TouchableOpacity>
  </View>
);

// ===============================
// App Content (SAFE for Redux)
// ===============================
const AppContent = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const dispatch = useDispatch();

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getProfile());
    }
  }, [dispatch, isAuthenticated]);

  return <AppNavigator />;
};

// ===============================
// Main App
// ===============================
export default function App() {

  const onNavigationStateChange = () => {
    const routeName = getCurrentRoute();
  };

  useEffect(() => {
    const checkForUpdates = async () => {
      if (!__DEV__) {
        try {
          const update = await Updates.checkForUpdateAsync();
          if (update.isAvailable) {
            await Updates.fetchUpdateAsync();
          }
        } catch (error) {
          console.log('Error checking updates:', error);
        }
      }
    };

    checkForUpdates();
  }, []);

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <PersistGate loading={<Text>Loading...</Text>} persistor={persistor}>
          <AuthProvider>
            <CartProvider>
              <AppErrorBoundary
                fallback={({ error, resetError }) => (
                  <NavigationFallback error={error} resetError={resetError} />
                )}
                onError={(error, errorInfo) => {
                  logErrorToService(error, errorInfo, getCurrentRoute());
                }}
              >
                <NavigationContainer
                  ref={navigationRef}
                  onStateChange={onNavigationStateChange}
                  fallback={<Text>Loading...</Text>}
                >
                  <StatusBar style="auto" />
                  <AppContent />
                </NavigationContainer>
              </AppErrorBoundary>
            </CartProvider>
          </AuthProvider>
        </PersistGate>
      </Provider>
    </SafeAreaProvider>
  );
}

// ===============================
// Styles
// ===============================
const styles = StyleSheet.create({
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 20,
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  fallbackMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  fallbackButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  fallbackButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});