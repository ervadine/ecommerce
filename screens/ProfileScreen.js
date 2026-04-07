import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import {  
  logoutUser, 
  selectUser, 
  selectIsAuthenticated,
  selectWishlist 
} from '../store/redux/authSlice';
import { selectOrders, fetchOrders } from '../store/redux/orderSlice';
import { selectCartItemCount, fetchCart } from '../store/redux/cartSlice';
import styles from '../styles/profileStyles';
import { useEffect } from 'react';
import { resetAllSlices } from '../store/redux/resetActions';
const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const orders = useSelector(selectOrders) || [];
  const wishlist = useSelector(selectWishlist) || [];
  const cartItemCount = useSelector(selectCartItemCount) || 0;

  // Get user's full name
  const getFullName = () => {
    if (user?.firstName || user?.lastName) {
      return `${user?.firstName || ''} ${user?.lastName || ''}`.trim();
    }
    return user?.name || 'Guest User';
  };

 const getAvatar = () => {
    if (user?.avatar) {
      // If avatar is an object with url property
      if (typeof user.avatar === 'object' && user.avatar.url) {
        return user.avatar.url;
      }
      // If avatar is a string (URL)
      if (typeof user.avatar === 'string') {
        return user.avatar;
      }
    }
    return 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png';
  };

  // Get order count
  const getOrderCount = () => {
    return orders.length || 0;
  };

  // Get wishlist count
  const getWishlistCount = () => {
    return wishlist.length || 0;
  };

  useEffect(()=>{
    dispatch(fetchCart())
    dispatch(fetchOrders())
  },[dispatch])


const menuItems = [
  {
    icon: 'bag-handle-outline',
    title: 'My Orders',
    subtitle: `${getOrderCount()} orders placed`,
    screen: 'Orders',
  },
  {
    icon: 'close-circle-outline', // Cancel Order icon
    title: 'Cancel Order',
    subtitle: 'Cancel pending orders',
    screen: 'CancelOrder',
  },
  {
    icon: 'heart-outline',
    title: 'Wishlist',
    subtitle: `${getWishlistCount()} items`,
    screen: 'Wishlist',
  },
  {
    icon: 'location-outline',
    title: 'My Addresses',
    subtitle: 'Manage your addresses',
    screen: 'Addresses',
  },
  {
    icon: 'card-outline',
    title: 'Payment Methods',
    subtitle: 'Saved cards and wallets',
    screen: 'PaymentMethods',
  },
  {
    icon: 'person-outline',
    title: 'Edit Profile',
    subtitle: 'Update your information',
    screen: 'EditProfile',
  },
  {
    icon: 'cart-outline',
    title: 'Cart',
    subtitle: `${cartItemCount} items in cart`,
    screen: 'Cart',
  },
  {
    icon: 'help-circle-outline',
    title: 'Help & Support',
    subtitle: 'FAQs and contact us',
    screen: 'Support',
  },
  {
    icon: 'settings-outline',
    title: 'Settings',
    subtitle: 'App preferences',
    screen: 'Settings',
  },
];

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await dispatch(logoutUser()).unwrap();
            dispatch(resetAllSlices())
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            });
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.profileImageContainer}>
          <Image
            source={{ uri: getAvatar() }}
            style={styles.profileImage}
          />
          <TouchableOpacity style={styles.editImageButton}>
            <Icon name="camera" size={16} color={colors.white} />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.userName}>{getFullName()}</Text>
        <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{getOrderCount()}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{getWishlistCount()}</Text>
            <Text style={styles.statLabel}>Wishlist</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => navigation.navigate(item.screen)}
          >
            <View style={styles.menuItemLeft}>
              <Icon name={item.icon} size={24} color={colors.primary} />
              <View style={styles.menuItemText}>
                <Text style={styles.menuItemTitle}>{item.title}</Text>
                <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
              </View>
            </View>
            <Icon name="chevron-forward" size={20} color={colors.gray400} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Icon name="log-out-outline" size={24} color={colors.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.versionText}>Version 1.0.0</Text>
    </ScrollView>
  );
};



export default ProfileScreen;