// screens/SettingsScreen.js - Updated to use Redux
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import { logoutUser, selectUser, deleteUser } from '../store/redux/authSlice';
import { resetAllSlices } from '../store/redux/resetActions';
import styles from '../styles/settingStyles';

const SettingsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [isDeleting, setIsDeleting] = useState(false);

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
            try {
              // Reset all slices first
              dispatch(resetAllSlices());
              // Then logout
              await dispatch(logoutUser()).unwrap();
              // Navigation will automatically go to login screen
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      '⚠️ This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: confirmDeleteAccount,
        },
      ]
    );
  };

  const confirmDeleteAccount = async () => {
    if (!user?._id) {
      Alert.alert('Error', 'User information not found');
      return;
    }

    setIsDeleting(true);
    
    try {
      // Call the deleteUser API through Redux
      const result = await dispatch(deleteUser(user._id)).unwrap();
      
      if (result.success) {
        // Reset all Redux slices to clear all app state
        dispatch(resetAllSlices());
        
        // Show success message
        Alert.alert(
          'Account Deleted',
          'Your account has been successfully deleted. We are sad to see you go!',
          [
            {
              text: 'OK',
              onPress: () => {
                // Navigate to login screen
                navigation.replace('Login');
              },
            },
          ]
        );
      }
    } catch (error) {
      console.error('Delete account error:', error);
      Alert.alert(
        'Delete Failed',
        error?.message || error?.response?.data?.message || 'Failed to delete account. Please try again later.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const renderSection = (title, children) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );

  const renderMenuItem = (icon, label, value, onPress, rightIcon = 'chevron-forward') => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <Icon name={icon} size={22} color={colors.primary} />
        <Text style={styles.menuItemLabel}>{label}</Text>
      </View>
      <View style={styles.menuItemRight}>
        {value && <Text style={styles.menuItemValue}>{value}</Text>}
        <Icon name={rightIcon} size={20} color={colors.gray400} />
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Account Section */}
      {renderSection('Account',
        <>
          {renderMenuItem('person-circle-outline', 'Personal Information', null, () => navigation.navigate('EditProfile'))}
          {renderMenuItem('lock-closed-outline', 'Change Password', null, () => navigation.navigate('ChangePassword'))}
        </>
      )}

      {/* Privacy Section */}
      {renderSection('Privacy & Security',
        <>
          {renderMenuItem('eye-outline', 'Privacy Policy', null, () => navigation.navigate('PrivacyPolicy'))}
          {renderMenuItem('document-text-outline', 'Terms of Service', null, () => navigation.navigate('TermsOfService'))}
        </>
      )}

      {/* Support Section */}
      {renderSection('Support',
        <>
          {renderMenuItem('help-circle-outline', 'Help Center', null, () => navigation.navigate('Support'))}
      
        </>
      )}

      {/* Danger Zone */}
      <View style={styles.dangerSection}>
        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
          disabled={isDeleting}
        >
          <Icon name="log-out-outline" size={22} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.deleteButton, isDeleting && styles.disabledButton]} 
          onPress={handleDeleteAccount}
          disabled={isDeleting}
        >
          <Icon name="trash-outline" size={22} color={colors.error} />
          <Text style={styles.deleteText}>
            {isDeleting ? 'Deleting...' : 'Delete Account'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.copyright}>© 2024 Dar Shopping. All rights reserved.</Text>
    </ScrollView>
  );
};

export default SettingsScreen;