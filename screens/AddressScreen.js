// AddressScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import { useUserProfile } from '../hooks/useUserProfile';
import AddressForm from '../components/AddressForm';
import styles from '../styles/addressStyles';

const AddressScreen = ({ navigation }) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Use the useUserProfile hook
  const {
    user,
    isAuthenticated,
    isLoading: profileLoading,
    addresses,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    getFullName,
  } = useUserProfile();

  const handleDeleteAddress = async (address) => {
    Alert.alert(
      'Delete Address',
      `Are you sure you want to delete ${address.fullName || address.name || 'this'} address?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await removeAddress(address._id || address.id);
              Alert.alert('Success', 'Address deleted successfully');
            } catch (error) {
              console.error('Error deleting address:', error);
              Alert.alert('Error', 'Failed to delete address. Please try again.');
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (address) => {
    setIsLoading(true);
    try {
      await setDefaultAddress(address._id || address.id);
      Alert.alert('Success', 'Default address updated successfully');
    } catch (error) {
      console.error('Error setting default address:', error);
      Alert.alert('Error', 'Failed to set default address. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setIsFormVisible(true);
  };

  const handleAddNewAddress = () => {
    setEditingAddress(null);
    setIsFormVisible(true);
  };

  const handleAddAddressSubmit = async (addressData) => {
  setIsLoading(true);
  try {
    const newAddress = {
      id: Date.now().toString(),
      // Remove fullName and name fields
      street: addressData.street,
      addressLine1: addressData.street,
      apt: addressData.apt,
      addressLine2: addressData.apt,
      city: addressData.city,
      state: addressData.state,
      zipCode: addressData.zipCode,
      postalCode: addressData.zipCode,
      country: addressData.country,
      phone: addressData.phone,
      isDefault: addresses.length === 0, // Make default if it's the first address
    };
    
    await addAddress(newAddress);
    Alert.alert('Success', 'Address added successfully');
    setIsFormVisible(false);
  } catch (error) {
    console.error('Error adding address:', error);
    Alert.alert('Error', 'Failed to add address. Please try again.');
  } finally {
    setIsLoading(false);
  }
};


const handleUpdateAddressSubmit = async (addressData) => {
  setIsLoading(true);
  try {
    const updatedAddress = {
      ...editingAddress,
      // Remove fullName and name fields
      street: addressData.street,
      addressLine1: addressData.street,
      apt: addressData.apt,
      addressLine2: addressData.apt,
      city: addressData.city,
      state: addressData.state,
      zipCode: addressData.zipCode,
      postalCode: addressData.zipCode,
      country: addressData.country,
      phone: addressData.phone,
      isDefault: addressData.isDefault,
    };
    
    await updateAddress(editingAddress._id || editingAddress.id, updatedAddress);
    Alert.alert('Success', 'Address updated successfully');
    setIsFormVisible(false);
    setEditingAddress(null);
  } catch (error) {
    console.error('Error updating address:', error);
    Alert.alert('Error', 'Failed to update address. Please try again.');
  } finally {
    setIsLoading(false);
  }
};


const renderAddressItem = ({ item }) => (
  <View style={[styles.addressCard, item.isDefault && styles.defaultCard]}>
    {item.isDefault && (
      <View style={styles.defaultBadge}>
        <Icon name="checkmark-circle" size={16} color={colors.white} />
        <Text style={styles.defaultText}>Default</Text>
      </View>
    )}

    <View style={styles.addressHeader}>
      {/* Remove the name display or show something else like phone number */}
      <Text style={styles.addressName}>{item.phone || 'Address'}</Text>
      <View style={styles.addressActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEditAddress(item)}
          disabled={isLoading}
        >
          <Icon name="create-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteAddress(item)}
          disabled={isLoading}
        >
          <Icon name="trash-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      </View>
    </View>

    <Text style={styles.addressText}>{item.street || item.addressLine1}</Text>
    {(item.apt || item.addressLine2) && (
      <Text style={styles.addressText}>{item.apt || item.addressLine2}</Text>
    )}
    <Text style={styles.addressText}>
      {item.city}, {item.state} {item.zipCode || item.postalCode}
    </Text>
    <Text style={styles.addressText}>{item.country}</Text>
    <Text style={styles.addressPhone}>{item.phone || user?.phone}</Text>

    {!item.isDefault && (
      <TouchableOpacity
        style={styles.setDefaultButton}
        onPress={() => handleSetDefault(item)}
        disabled={isLoading}
      >
        <Text style={styles.setDefaultText}>Set as Default</Text>
      </TouchableOpacity>
    )}
  </View>
);


  // Show loading state while profile is loading
  if (profileLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading addresses...</Text>
      </View>
    );
  }

  // Show sign-in prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Icon name="person-outline" size={64} color={colors.gray300} />
        <Text style={styles.emptyTitle}>Please Sign In</Text>
        <Text style={styles.emptyText}>
          You need to be signed in to view and manage your addresses
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.addButtonText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={addresses}
        renderItem={renderAddressItem}
        keyExtractor={item => item._id || item.id}
        contentContainerStyle={styles.addressList}
        showsVerticalScrollIndicator={false}
     
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={handleAddNewAddress}
        disabled={isLoading}
      >
        <Icon name="add-circle" size={24} color={colors.white} />
        <Text style={styles.addButtonText}>Add New Address</Text>
      </TouchableOpacity>

      {/* Address Form Modal */}
      <AddressForm
        visible={isFormVisible}
        address={editingAddress}
        contact={user}
        onSubmit={editingAddress ? handleUpdateAddressSubmit : handleAddAddressSubmit}
        onCancel={() => {
          setIsFormVisible(false);
          setEditingAddress(null);
        }}
        isEditing={!!editingAddress}
      />
    </View>
  );
};

export default AddressScreen;