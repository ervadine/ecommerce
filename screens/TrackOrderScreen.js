import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import { cancelOrder } from '../store/redux/orderSlice';

const TrackOrderScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { order } = route.params;

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return colors.warning;
      case 'processing': return colors.info;
      case 'confirmed': return colors.primary;
      case 'shipped': return colors.primary;
      case 'delivered': return colors.success;
      case 'cancelled': return colors.error;
      default: return colors.gray500;
    }
  };

  const getStatusSteps = (status) => {
    switch (status) {
      case 'pending':
        return [
          { id: 1, label: 'Order Confirmed', status: 'completed' },
          { id: 2, label: 'Processing', status: 'pending' },
          { id: 3, label: 'Shipped', status: 'pending' },
          { id: 4, label: 'Delivered', status: 'pending' },
        ];
      case 'confirmed':
      case 'processing':
        return [
          { id: 1, label: 'Order Confirmed', status: 'completed' },
          { id: 2, label: 'Processing', status: 'active' },
          { id: 3, label: 'Shipped', status: 'pending' },
          { id: 4, label: 'Delivered', status: 'pending' },
        ];
      case 'shipped':
        return [
          { id: 1, label: 'Order Confirmed', status: 'completed' },
          { id: 2, label: 'Processing', status: 'completed' },
          { id: 3, label: 'Out for Delivery', status: 'active' },
          { id: 4, label: 'Delivered', status: 'pending' },
        ];
      case 'delivered':
        return [
          { id: 1, label: 'Order Confirmed', status: 'completed' },
          { id: 2, label: 'Processing', status: 'completed' },
          { id: 3, label: 'Shipped', status: 'completed' },
          { id: 4, label: 'Delivered', status: 'completed' },
        ];
      default:
        return [
          { id: 1, label: 'Order Confirmed', status: 'pending' },
          { id: 2, label: 'Processing', status: 'pending' },
          { id: 3, label: 'Shipped', status: 'pending' },
          { id: 4, label: 'Delivered', status: 'pending' },
        ];
    }
  };

  const trackingSteps = getStatusSteps(order.status);

  const handleCancelOrder = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(cancelOrder({ 
                orderId: order.id || order._id, 
                reason: 'Cancelled by customer' 
              })).unwrap();
              Alert.alert('Success', 'Order has been cancelled');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', error || 'Failed to cancel order');
            }
          },
        },
      ]
    );
  };

  const handleCallSupport = () => {
    Alert.alert(
      'Contact Support',
      'Call our support team at:\n+1 (800) 123-4567\n\nOr email us at:\nsupport@darcollection.com',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log('Call support') },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Status Banner */}
      <View style={[styles.statusBanner, { backgroundColor: getStatusColor(order.status) }]}>
        <Icon name={order.status === 'delivered' ? 'checkmark-circle' : 'cube-outline'} size={32} color={colors.white} />
        <View style={styles.statusInfo}>
          <Text style={styles.statusTitle}>
            Order {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
          </Text>
          <Text style={styles.statusDate}>
            Order #{order.orderNumber || order.id}
          </Text>
          <Text style={styles.statusDate}>
            {order.formattedDateTime || new Date(order.updatedAt || order.createdAt).toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Tracking Timeline */}
      <View style={styles.timelineCard}>
        <Text style={styles.timelineTitle}>Order Timeline</Text>
        {trackingSteps.map((step, index) => (
          <View key={step.id} style={styles.timelineItem}>
            <View style={styles.timelineLeft}>
              <View style={[
                styles.timelineDot,
                step.status === 'completed' && styles.timelineDotCompleted,
                step.status === 'active' && styles.timelineDotActive,
              ]}>
                {step.status === 'completed' && (
                  <Icon name="checkmark" size={12} color={colors.white} />
                )}
              </View>
              {index < trackingSteps.length - 1 && (
                <View style={[
                  styles.timelineLine,
                  step.status === 'completed' && styles.timelineLineCompleted,
                ]} />
              )}
            </View>
            <View style={styles.timelineContent}>
              <Text style={[
                styles.timelineLabel,
                step.status === 'active' && styles.timelineLabelActive,
              ]}>
                {step.label}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Order Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Order Summary</Text>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Order Number:</Text>
          <Text style={styles.summaryValue}>{order.orderNumber || order.id}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Items:</Text>
          <Text style={styles.summaryValue}>{order.itemCount || order.items?.length || 0}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Amount:</Text>
          <Text style={styles.summaryValue}>${(order.total || 0).toFixed(2)}</Text>
        </View>
        
        {order.shippingAddress && (
          <View style={styles.addressContainer}>
            <Icon name="location-outline" size={18} color={colors.primary} />
            <Text style={styles.addressText} numberOfLines={2}>
              {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
            </Text>
          </View>
        )}
      </View>

      {/* Delivery Instructions */}
      <View style={styles.instructionsCard}>
        <Text style={styles.instructionsTitle}>Delivery Instructions</Text>
        <View style={styles.instructionItem}>
          <Icon name="call-outline" size={16} color={colors.primary} />
          <Text style={styles.instructionText}>Call upon arrival</Text>
        </View>
        <View style={styles.instructionItem}>
          <Icon name="lock-closed-outline" size={16} color={colors.primary} />
          <Text style={styles.instructionText}>Leave at door if not home</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        {(order.status === 'pending' || order.status === 'confirmed') && order.isCancellable !== false && (
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
            <Icon name="close-outline" size={20} color={colors.error} />
            <Text style={styles.cancelButtonText}>Cancel Order</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.supportButton} onPress={handleCallSupport}>
          <Icon name="help-buoy-outline" size={20} color={colors.primary} />
          <Text style={styles.supportButtonText}>Contact Support</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Need real-time updates? Check your email for tracking notifications.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  statusInfo: {
    marginLeft: 16,
    flex: 1,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
  },
  statusDate: {
    fontSize: 12,
    color: colors.white,
    opacity: 0.9,
  },
  timelineCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timelineTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 50,
  },
  timelineLeft: {
    width: 20,
    alignItems: 'center',
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.gray300,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  timelineDotCompleted: {
    backgroundColor: colors.success,
  },
  timelineDotActive: {
    backgroundColor: colors.primary,
    transform: [{ scale: 1.2 }],
  },
  timelineLine: {
    position: 'absolute',
    top: 16,
    width: 2,
    height: 34,
    backgroundColor: colors.gray300,
  },
  timelineLineCompleted: {
    backgroundColor: colors.success,
  },
  timelineContent: {
    flex: 1,
    marginLeft: 12,
    marginBottom: 16,
  },
  timelineLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  timelineLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  addressText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
  instructionsCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  instructionText: {
    marginLeft: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
  actionSection: {
    padding: 16,
    paddingBottom: 8,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  cancelButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.error,
    fontWeight: '500',
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    padding: 16,
  },
  supportButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default TrackOrderScreen;