import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import { useUserProfile } from '../hooks/useUserProfile';

const PaymentMethodsScreen = ({ navigation }) => {
  const {
    paymentCards,
    isLoading,
    fetchPaymentCards,
    deletePaymentCard,
    setDefaultPaymentCard,
    getMaskedCardNumber,
    getCardTypeIcon,
    formatExpiryDate,
    isCardExpired,
    hasPaymentCards,
  } = useUserProfile();

  const [localLoading, setLocalLoading] = useState(false);

  // Fetch payment cards when screen loads
  useEffect(() => {
    const loadPaymentCards = async () => {
      try {
        await fetchPaymentCards();
      } catch (error) {
        console.error('Failed to load payment cards:', error);
      }
    };
    
    loadPaymentCards();
  }, [fetchPaymentCards]);

  const getPaymentIcon = useCallback((cardType) => {
    // Use the hook's getCardTypeIcon method or map manually
    const iconName = getCardTypeIcon(cardType);
    
    // Map icon names to Ionicons names
    const iconMap = {
      'card-visa': 'card-outline',
      'card-mastercard': 'card-outline',
      'card-amex': 'card-outline',
      'card-discover': 'card-outline',
      'card-outline': 'card-outline',
      'logo-paypal': 'logo-paypal',
      'logo-apple': 'logo-apple',
      'logo-google': 'logo-google',
      'wallet-outline': 'wallet-outline',
    };
    
    return iconMap[iconName] || 'card-outline';
  }, [getCardTypeIcon]);

  const handleDeletePayment = useCallback((card) => {
    Alert.alert(
      'Delete Payment Method',
      `Are you sure you want to delete this ${card.cardType} ending in ${card.lastFourDigits}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLocalLoading(true);
            try {
              await deletePaymentCard(card._id);
              Alert.alert('Success', 'Payment method deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete payment method. Please try again.');
            } finally {
              setLocalLoading(false);
            }
          },
        },
      ]
    );
  }, [deletePaymentCard]);

  const handleSetDefault = useCallback(async (card) => {
    setLocalLoading(true);
    try {
      await setDefaultPaymentCard(card._id);
      Alert.alert('Success', 'Default payment method updated');
    } catch (error) {
      Alert.alert('Error', 'Failed to set default payment method. Please try again.');
    } finally {
      setLocalLoading(false);
    }
  }, [setDefaultPaymentCard]);

  const renderPaymentItem = useCallback(({ item }) => {
    const isExpired = isCardExpired(item.expiryMonth, item.expiryYear);
    
    return (
      <View style={[styles.paymentCard, item.isDefault && styles.defaultCard, isExpired && styles.expiredCard]}>
        {item.isDefault && (
          <View style={styles.defaultBadge}>
            <Icon name="checkmark-circle" size={16} color={colors.white} />
            <Text style={styles.defaultText}>Default</Text>
          </View>
        )}

        {isExpired && (
          <View style={styles.expiredBadge}>
            <Icon name="warning-outline" size={14} color={colors.white} />
            <Text style={styles.expiredText}>Expired</Text>
          </View>
        )}

        <View style={styles.paymentHeader}>
          <View style={styles.paymentInfo}>
            <Icon name={getPaymentIcon(item.cardType)} size={32} color={colors.primary} />
            <View style={styles.paymentDetails}>
              <Text style={styles.paymentName}>{item.cardholderName}</Text>
              <Text style={styles.paymentNumber}>
                {getMaskedCardNumber(item)}
              </Text>
              <Text style={styles.paymentExpiry}>
                Expires {formatExpiryDate(item.expiryMonth, item.expiryYear)}
                {isExpired && ' (Expired)'}
              </Text>
            </View>
          </View>
          
          <View style={styles.paymentActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleDeletePayment(item)}
              disabled={localLoading}
            >
              <Icon name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
        </View>

        {!item.isDefault && !isExpired && (
          <TouchableOpacity
            style={styles.setDefaultButton}
            onPress={() => handleSetDefault(item)}
            disabled={localLoading}
          >
            <Text style={styles.setDefaultText}>Set as Default</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }, [getPaymentIcon, getMaskedCardNumber, formatExpiryDate, isCardExpired, handleDeletePayment, handleSetDefault, localLoading]);

  const renderEmptyState = useCallback(() => (
    <View style={styles.emptyContainer}>
      <Icon name="card-outline" size={64} color={colors.gray300} />
      <Text style={styles.emptyTitle}>No payment methods</Text>
      <Text style={styles.emptyText}>
        Add a payment method to speed up checkout
      </Text>
    </View>
  ), []);

  const renderFooter = useCallback(() => {
    if (isLoading || localLoading) {
      return (
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    }
    return null;
  }, [isLoading, localLoading]);

  if (isLoading && !paymentCards.length) {
    return (
      <View style={[styles.container, styles.centerContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading payment methods...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={paymentCards}
        renderItem={renderPaymentItem}
        keyExtractor={item => item._id}
        contentContainerStyle={[
          styles.paymentList,
          !paymentCards.length && styles.emptyList
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={renderFooter}
        refreshing={isLoading}
        onRefresh={fetchPaymentCards}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddPaymentMethod')}
        disabled={localLoading}
      >
        <Icon name="add-circle" size={24} color={colors.white} />
        <Text style={styles.addButtonText}>Add Payment Method</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentList: {
    padding: 16,
    paddingBottom: 80,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  paymentCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  defaultCard: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  expiredCard: {
    opacity: 0.7,
    backgroundColor: colors.gray100,
  },
  defaultBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    zIndex: 1,
  },
  expiredBadge: {
    position: 'absolute',
    top: -10,
    left: 16,
    backgroundColor: colors.error,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    zIndex: 1,
  },
  defaultText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  expiredText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentDetails: {
    marginLeft: 12,
    flex: 1,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  paymentNumber: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  paymentExpiry: {
    fontSize: 12,
    color: colors.gray400,
  },
  paymentActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
  },
  setDefaultButton: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
    alignItems: 'center',
  },
  setDefaultText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonText: {
    marginLeft: 8,
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default PaymentMethodsScreen;