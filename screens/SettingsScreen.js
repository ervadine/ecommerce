import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import { useAuth } from '../contexts/AuthContext';

const SettingsScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
    sms: false,
    promotions: true,
    orderUpdates: true,
  });

  const [privacy, setPrivacy] = useState({
    shareData: false,
    twoFactor: false,
  });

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
            await logout();
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: () => {
            // Implement account deletion logic
            Alert.alert('Account Deleted', 'Your account has been deleted');
            navigation.replace('Login');
          },
        },
      ]
    );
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

  const renderSwitchItem = (icon, label, value, onValueChange) => (
    <View style={styles.switchItem}>
      <View style={styles.switchItemLeft}>
        <Icon name={icon} size={22} color={colors.primary} />
        <Text style={styles.switchItemLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.gray300, true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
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

      {/* Notifications Section */}
      {renderSection('Notifications',
        <>
          {renderSwitchItem('notifications-outline', 'Push Notifications', notifications.push, (value) => 
            setNotifications({ ...notifications, push: value })
          )}
          {renderSwitchItem('mail-outline', 'Email Notifications', notifications.email, (value) => 
            setNotifications({ ...notifications, email: value })
          )}
          {renderSwitchItem('chatbubble-outline', 'SMS Notifications', notifications.sms, (value) => 
            setNotifications({ ...notifications, sms: value })
          )}
          {renderSwitchItem('pricetag-outline', 'Promotions & Offers', notifications.promotions, (value) => 
            setNotifications({ ...notifications, promotions: value })
          )}
          {renderSwitchItem('cube-outline', 'Order Updates', notifications.orderUpdates, (value) => 
            setNotifications({ ...notifications, orderUpdates: value })
          )}
        </>
      )}

      {/* Privacy Section */}
      {renderSection('Privacy & Security',
        <>
          {renderSwitchItem('share-outline', 'Share Usage Data', privacy.shareData, (value) => 
            setPrivacy({ ...privacy, shareData: value })
          )}
          {renderSwitchItem('shield-checkmark-outline', 'Two-Factor Authentication', privacy.twoFactor, (value) => 
            setPrivacy({ ...privacy, twoFactor: value })
          )}
          {renderMenuItem('eye-outline', 'Privacy Policy', null, () => navigation.navigate('PrivacyPolicy'))}
          {renderMenuItem('document-text-outline', 'Terms of Service', null, () => navigation.navigate('TermsOfService'))}
        </>
      )}

      {/* Preferences Section */}
      {renderSection('Preferences',
        <>
          {renderMenuItem('language-outline', 'Language', 'English')}
          {renderMenuItem('cash-outline', 'Currency', 'USD ($)')}
          {renderMenuItem('moon-outline', 'Dark Mode', null, () => {}, 'toggle-outline')}
        </>
      )}

      {/* Support Section */}
      {renderSection('Support',
        <>
          {renderMenuItem('help-circle-outline', 'Help Center', null, () => navigation.navigate('Help'))}
          {renderMenuItem('chatbubbles-outline', 'Contact Us', null, () => navigation.navigate('Contact'))}
          {renderMenuItem('information-circle-outline', 'About', 'Version 1.0.0')}
        </>
      )}

      {/* Danger Zone */}
      <View style={styles.dangerSection}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="log-out-outline" size={22} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Icon name="trash-outline" size={22} color={colors.error} />
          <Text style={styles.deleteText}>Delete Account</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.copyright}>© 2024 Dar Shopping. All rights reserved.</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  sectionContent: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.gray200,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemLabel: {
    marginLeft: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemValue: {
    marginRight: 8,
    fontSize: 14,
    color: colors.textSecondary,
  },
  switchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  switchItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchItemLabel: {
    marginLeft: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  dangerSection: {
    padding: 16,
    marginBottom: 24,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.error,
    fontWeight: '500',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.error,
  },
  deleteText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.error,
    fontWeight: '500',
  },
  copyright: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.gray400,
    marginBottom: 20,
  },
});

export default SettingsScreen;