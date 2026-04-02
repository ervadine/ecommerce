import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';

const OrderConfirmationScreen = ({ navigation, route }) => {
  const { order } = route.params;

  useEffect(() => {
    // In real app, you might want to send confirmation email here
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out my order #${order.id} from Dar Shopping!`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon name="checkmark-circle" size={80} color={colors.success} />
        </View>

        <Text style={styles.title}>Order Placed Successfully!</Text>
        <Text style={styles.subtitle}>
          Thank you for your purchase. Your order has been received and is being processed.
        </Text>

        <View style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <Text style={styles.orderLabel}>Order Number</Text>
            <Text style={styles.orderNumber}>#{order.id}</Text>
          </View>

          <View style={styles.orderDetail}>
            <Icon name="calendar-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.orderDetailText}>
              {new Date(order.createdAt).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.orderDetail}>
            <Icon name="time-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.orderDetailText}>
              {new Date(order.createdAt).toLocaleTimeString()}
            </Text>
          </View>

          <View style={styles.orderDetail}>
            <Icon name="card-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.orderDetailText}>
              Total: ${order.total?.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>What's Next?</Text>
          <View style={styles.infoItem}>
            <Icon name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.infoText}>You'll receive an order confirmation email</Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.infoText}>We'll notify you when your order ships</Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.infoText}>You can track your order in My Orders</Text>
          </View>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Icon name="share-social-outline" size={20} color={colors.primary} />
          <Text style={styles.shareButtonText}>Share Order</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.trackButton}
          onPress={() => navigation.navigate('TrackOrder', { order })}
        >
          <Icon name="location-outline" size={20} color={colors.white} />
          <Text style={styles.trackButtonText}>Track Order</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.ordersButton}
          onPress={() => navigation.navigate('Orders')}
        >
          <Icon name="list-outline" size={20} color={colors.primary} />
          <Text style={styles.ordersButtonText}>View All Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.homeButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginVertical: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  orderLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  orderDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderDetailText: {
    marginLeft: 12,
    fontSize: 14,
    color: colors.textPrimary,
  },
  infoCard: {
    backgroundColor: colors.gray50,
    borderRadius: 12,
    padding: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    marginLeft: 12,
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
  buttonContainer: {
    padding: 20,
    paddingBottom: 30,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  shareButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  trackButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.white,
    fontWeight: 'bold',
  },
  ordersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  ordersButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
  },
  homeButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  homeButtonText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

export default OrderConfirmationScreen;