// navigation/AppNavigator.js

import React, { useEffect, useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector, useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Screens
import HomeScreen from '../screens/HomeScreen';
import ProductListScreen from '../screens/ProductListScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OrderConfirmationScreen from '../screens/OrderConfirmationScreen';
import OrdersScreen from '../screens/OrdersScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import TrackOrderScreen from '../screens/TrackOrderScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import AddressScreen from '../screens/AddressScreen';
import AddEditAddressScreen from '../screens/AddEditAddressScreen';
import PaymentMethodsScreen from '../screens/PaymentMethodsScreen';
import AddPaymentMethodScreen from '../screens/AddPaymentMethodScreen';
import SettingsScreen from '../screens/SettingsScreen';
import WishlistScreen from '../screens/WishlistScreen';
import ChangePasswordScreen from '../screens/ChangePassswordScreen';
import CancelOrderScreen from '../screens/CancelOrderScreen';
import HelpSupportScreen from '../screens/HelpSupportScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsOfServiceScreen from '../screens/TermsOfServiceScreen';

// Redux
import {
  selectIsAuthenticated,
  checkAuthStatus,
} from '../store/redux/authSlice';
import { selectCartItemCount } from '../store/redux/cartSlice';

// Styles
import { colors } from '../constants/colors';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

//////////////////////////////
// Header Options
//////////////////////////////
const getHeaderOptions = (title) => ({
  title,
  headerStyle: {
    backgroundColor: colors.white,
  },
  headerTitleStyle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  headerBackVisible: true,
  headerBackTitleVisible: false,
  headerBackImage: () => (
    <Icon name="arrow-back" size={24} color={colors.textPrimary} style={{ marginLeft: 10 }} />
  ),
});

//////////////////////////////
// Home Stack
//////////////////////////////
const HomeStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="HomeMain" component={HomeScreen} options={{ headerTitle: '' }} />
    <Stack.Screen name="ProductList" component={ProductListScreen} options={getHeaderOptions('Products')} />
    <Stack.Screen
      name="ProductDetail"
      component={ProductDetailScreen}
      options={getHeaderOptions('Product Details')}
      getId={({ params }) => params?.productId}
    />
  </Stack.Navigator>
);

//////////////////////////////
// Categories Stack
//////////////////////////////
const CategoriesStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="CategoriesMain" component={CategoriesScreen} options={getHeaderOptions('Categories')} />
    <Stack.Screen name="ProductList" component={ProductListScreen} options={getHeaderOptions('Products')} />
    <Stack.Screen
      name="ProductDetail"
      component={ProductDetailScreen}
      options={getHeaderOptions('Product Details')}
      getId={({ params }) => params?.productId}
    />
  </Stack.Navigator>
);

//////////////////////////////
// Cart Stack
//////////////////////////////
const CartStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="CartMain" component={CartScreen} options={getHeaderOptions('Shopping Cart')} />
    <Stack.Screen name="Checkout" component={CheckoutScreen} options={getHeaderOptions('Checkout')} />
    <Stack.Screen
      name="OrderConfirmation"
      component={OrderConfirmationScreen}
      options={{ ...getHeaderOptions('Order Confirmation'), headerLeft: null }}
    />
    <Stack.Screen
      name="ProductDetail"
      component={ProductDetailScreen}
      options={getHeaderOptions('Product Details')}
      getId={({ params }) => params?.productId}
    />
  </Stack.Navigator>
);

//////////////////////////////
// Profile Screens
//////////////////////////////
const ProfileScreens = () => (
  <Stack.Navigator>
    <Stack.Screen name="ProfileMain" component={ProfileScreen} options={getHeaderOptions('My Profile')} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} options={getHeaderOptions('Edit Profile')} />
    <Stack.Screen name="Wishlist" component={WishlistScreen} options={getHeaderOptions('My Wishlist')} />
    <Stack.Screen name="Orders" component={OrdersScreen} options={getHeaderOptions('My Orders')} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={getHeaderOptions('Order Details')} />
    <Stack.Screen name="TrackOrder" component={TrackOrderScreen} options={getHeaderOptions('Track Order')} />
    <Stack.Screen name="Addresses" component={AddressScreen} options={getHeaderOptions('My Addresses')} />
    <Stack.Screen
      name="AddEditAddress"
      component={AddEditAddressScreen}
      options={({ route }) => ({
        ...getHeaderOptions(route.params?.address ? 'Edit Address' : 'Add Address'),
      })}
    />
    <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} options={getHeaderOptions('Payment Methods')} />
    <Stack.Screen name="AddPaymentMethod" component={AddPaymentMethodScreen} options={getHeaderOptions('Add Payment Method')} />
    <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={getHeaderOptions('Change Password')} />
    <Stack.Screen name="Support" component={HelpSupportScreen} options={getHeaderOptions('Help & Support')} />
    <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} options={{ headerShown: false }} />
    <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} options={{ headerShown: false }} />
    <Stack.Screen name="CancelOrder" component={CancelOrderScreen} options={getHeaderOptions('Cancel Order')} />
    <Stack.Screen name="Settings" component={SettingsScreen} options={getHeaderOptions('Settings')} />
  </Stack.Navigator>
);

//////////////////////////////
// Profile Stack (Auth)
//////////////////////////////
const ProfileStack = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : (
        <Stack.Screen name="ProfileScreens" component={ProfileScreens} />
      )}
    </Stack.Navigator>
  );
};

//////////////////////////////
// Main Tabs (Responsive)
//////////////////////////////
const MainTabNavigator = () => {
  const cartItemCount = useSelector(selectCartItemCount);
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Categories') iconName = focused ? 'grid' : 'grid-outline';
          else if (route.name === 'Cart') iconName = focused ? 'cart' : 'cart-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';

          return <Icon name={iconName} size={size} color={color} />;
        },

        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray400,
        headerShown: false,

        // ✅ Responsive Tab Bar
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 5,
          backgroundColor: colors.white,
          borderTopWidth: 1,
          borderTopColor: colors.gray100,
        },

        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />

      <Tab.Screen name="Categories" component={CategoriesStack} />

      <Tab.Screen
        name="Cart"
        component={CartStack}
        options={{
          tabBarBadge:
            cartItemCount > 0
              ? cartItemCount > 99
                ? '99+'
                : cartItemCount
              : 0,

          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.white,
            fontSize: 11,
            fontWeight: 'bold',
            minWidth: 20,
            height: 20,
            borderRadius: 10,
            marginTop: -insets.bottom / 6,
          },
        }}
      />

      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
};

//////////////////////////////
// Auth Loading
//////////////////////////////
const AuthLoadingScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.white }}>
    <ActivityIndicator size="large" color={colors.primary} />
    <Text style={{ marginTop: 20 }}>Loading...</Text>
  </View>
);

//////////////////////////////
// Root Navigator
//////////////////////////////
const AppNavigator = () => {
  const dispatch = useDispatch();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      await dispatch(checkAuthStatus());
      setIsCheckingAuth(false);
    };
    checkAuth();
  }, [dispatch]);

  if (isCheckingAuth) return <AuthLoadingScreen />;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainApp" component={MainTabNavigator} />
    </Stack.Navigator>
  );
};

export default AppNavigator;