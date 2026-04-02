// navigation/AppNavigator.js (Updated - Add Wishlist to Profile Stack)
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { TouchableOpacity, Text, View } from 'react-native';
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
import WishlistScreen from '../screens/WishlistScreen'; // Import WishlistScreen
import ChangePasswordScreen from '../screens/ChangePassswordScreen';
import { colors } from '../constants/colors';
import { selectIsAuthenticated } from '../store/redux/authSlice';
import { selectCartItemCount } from '../store/redux/cartSlice';
import CancelOrderScreen from '../screens/CancelOrderScreen';
import HelpSupportScreen from '../screens/HelpSupportScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const CartButton = ({ navigation }) => {
  const cartItemCount = useSelector(selectCartItemCount);
  
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('CartTab')}
      style={{ marginRight: 15, padding: 5 }}
    >
      <View>
        <Icon name="cart-outline" size={24} color={colors.textPrimary} />
        {cartItemCount > 0 && (
          <View style={{
            position: 'absolute',
            top: -6,
            right: -5,
            backgroundColor: colors.primary,
            borderRadius: 12,
            minWidth: 20,
            height: 20,
            paddingHorizontal: 5,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1.5,
            borderColor: colors.white,
            elevation: 2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.2,
            shadowRadius: 1,
          }}>
            <Text style={{ 
              color: colors.white, 
              fontSize: 11, 
              fontWeight: 'bold',
              lineHeight: 14,
              textAlign: 'center',
            }}>
              {cartItemCount > 99 ? '99+' : cartItemCount}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

// Auth Stack (for non-authenticated users)
const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

// Home Stack
const HomeStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="HomeMain" 
        component={HomeScreen} 
        options={({ navigation }) => ({
          title: 'Dar Collection',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="ProductList" 
        component={ProductListScreen}
        options={({ navigation }) => ({
          title: 'Products',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="ProductDetail" 
        component={ProductDetailScreen}
        options={({ navigation }) => ({
          title: 'Product Details',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
        getId={({ params }) => params?.productId}
      />
    </Stack.Navigator>
  );
};

// Categories Stack
const CategoriesStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="CategoriesMain" 
        component={CategoriesScreen} 
        options={({ navigation }) => ({
          title: 'Categories',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="ProductList" 
        component={ProductListScreen}
        options={({ navigation }) => ({
          title: 'Products',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="ProductDetail" 
        component={ProductDetailScreen}
        options={({ navigation }) => ({
          title: 'Product Details',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
        getId={({ params }) => params?.productId}
      />
    </Stack.Navigator>
  );
};

// Cart Stack
const CartStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="CartMain" 
        component={CartScreen} 
        options={({ navigation }) => ({
          title: 'Shopping Cart',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="Checkout" 
        component={CheckoutScreen}
        options={{ title: 'Checkout' }}
      />
      <Stack.Screen 
        name="OrderConfirmation" 
        component={OrderConfirmationScreen}
        options={{ title: 'Order Confirmation', headerLeft: null }}
      />
      <Stack.Screen 
        name="ProductDetail" 
        component={ProductDetailScreen}
        options={({ navigation }) => ({
          title: 'Product Details',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
        getId={({ params }) => params?.productId}
      />
    </Stack.Navigator>
  );
};

// Profile Stack (with authentication check)
const ProfileStack = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (!isAuthenticated) {
    return <AuthStack />;
  }

  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ProfileMain" 
        component={ProfileScreen} 
        options={({ navigation }) => ({
          title: 'My Profile',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{ title: 'Edit Profile' }}
      />
      <Stack.Screen 
        name="Wishlist" 
        component={WishlistScreen}
        options={({ navigation }) => ({
          title: 'My Wishlist',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="Orders" 
        component={OrdersScreen}
        options={({ navigation }) => ({
          title: 'My Orders',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="OrderDetail" 
        component={OrderDetailScreen}
        options={({ navigation }) => ({
          title: 'Order Details',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="TrackOrder" 
        component={TrackOrderScreen}
        options={({ navigation }) => ({
          title: 'Track Order',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="Addresses" 
        component={AddressScreen}
        options={({ navigation }) => ({
          title: 'My Addresses',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="AddEditAddress" 
        component={AddEditAddressScreen}
        options={({ route }) => ({ 
          title: route.params?.address ? 'Edit Address' : 'Add Address' 
        })}
      />
      <Stack.Screen 
        name="PaymentMethods" 
        component={PaymentMethodsScreen}
        options={({ navigation }) => ({
          title: 'Payment Methods',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="AddPaymentMethod" 
        component={AddPaymentMethodScreen}
        options={{ title: 'Add Payment Method' }}
      />
      <Stack.Screen 
  name="ChangePassword" 
  component={ChangePasswordScreen}
  options={{ title: 'Change Password' }}
/>
<Stack.Screen 
  name="Support" 
  component={HelpSupportScreen}
  options={{ title: 'Help & Support' }}
/>
<Stack.Screen 
  name="CancelOrder" 
  component={CancelOrderScreen}
  options={{ title: 'Cancel Order' }}
/>
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={({ navigation }) => ({
          title: 'Settings',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="ProductDetail" 
        component={ProductDetailScreen}
        options={({ navigation }) => ({
          title: 'Product Details',
          headerRight: () => <CartButton navigation={navigation} />,
        })}
        getId={({ params }) => params?.productId}
      />
    </Stack.Navigator>
  );
};

// Main Tab Navigator (for authenticated users)
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'CategoriesTab') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'CartTab') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray400,
        headerShown: false,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} />
      <Tab.Screen name="CategoriesTab" component={CategoriesStack} />
      <Tab.Screen name="CartTab" component={CartStack} />
      <Tab.Screen name="ProfileTab" component={ProfileStack} />
    </Tab.Navigator>
  );
};

// Root Navigator - handles authentication flow
const AppNavigator = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="MainApp" component={MainTabNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;