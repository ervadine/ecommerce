import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import { cancelOrder } from '../store/redux/orderSlice';

const OrderDetailScreen = ({ navigation, route }) => {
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return 'time-outline';
      case 'processing': return 'sync-outline';
      case 'confirmed': return 'checkmark-circle-outline';
      case 'shipped': return 'cube-outline';
      case 'delivered': return 'checkmark-circle-outline';
      case 'cancelled': return 'close-circle-outline';
      default: return 'help-outline';
    }
  };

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

  const handleTrackOrder = () => {
    navigation.navigate('TrackOrder', { order });
  };

  const handleReorder = () => {
    // Implement reorder logic - add items to cart
    Alert.alert('Reorder', 'Items added to cart');
  };

  const handleContactSupport = () => {
    Alert.alert('Contact Support', 'support@darcollection.com\n+1 234 567 890');
  };

  // Get the primary image from the variant or product
  const getProductImage = (item) => {
    if (item.variant?.images && item.variant.images.length > 0) {
      const primaryImage = item.variant.images.find(img => img.isPrimary);
      return primaryImage?.url || item.variant.images[0]?.url;
    }
    if (item.product?.colorsWithPrice?.[0]?.images?.[0]?.url) {
      return item.product.colorsWithPrice[0].images[0].url;
    }
    return 'https://via.placeholder.com/150';
  };

  const getProductName = (item) => {
    return item.product?.name || item.name || 'Product';
  };

  const getProductPrice = (item) => {
    return item.price || item.product?.priceRange?.min || 0;
  };

  const getProductVariantInfo = (item) => {
    const color = item.variant?.colorValue || item.selectedColor;
    const size = item.variant?.sizeValue || item.selectedSize;
    if (color && size) return `${color} / ${size}`;
    if (color) return color;
    if (size) return size;
    return '';
  };

  const timelineSteps = [
    { status: 'pending', label: 'Order Placed', date: order.createdAt },
    { status: 'confirmed', label: 'Confirmed', date: order.statusHistory?.find(h => h.status === 'confirmed')?.timestamp || null },
    { status: 'processing', label: 'Processing', date: order.statusHistory?.find(h => h.status === 'processing')?.timestamp || null },
    { status: 'shipped', label: 'Shipped', date: order.statusHistory?.find(h => h.status === 'shipped')?.timestamp || null },
    { status: 'delivered', label: 'Delivered', date: order.statusHistory?.find(h => h.status === 'delivered')?.timestamp || null },
  ];

  const currentStepIndex = timelineSteps.findIndex(step => step.status === order.status);
  const orderStatus = order.status || 'pending';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Status Banner */}
      <View style={[styles.statusBanner, { backgroundColor: getStatusColor(orderStatus) }]}>
        <Icon name={getStatusIcon(orderStatus)} size={32} color={colors.white} />
        <View style={styles.statusInfo}>
          <Text style={styles.statusTitle}>
            Order {orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1)}
          </Text>
          <Text style={styles.statusDate}>
            Order #{order.orderNumber || order.id}
          </Text>
          <Text style={styles.statusDate}>
            {order.formattedDateTime || new Date(order.updatedAt || order.createdAt).toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Order Timeline */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Timeline</Text>
        <View style={styles.timeline}>
          {timelineSteps.map((step, index) => {
            const isCompleted = index <= currentStepIndex && step.status !== orderStatus;
            const isCurrent = step.status === orderStatus;
            
            return (
              <View key={index} style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View style={[
                    styles.timelineDot,
                    (isCompleted || isCurrent) && styles.timelineDotActive,
                  ]}>
                    {isCompleted && (
                      <Icon name="checkmark" size={12} color={colors.white} />
                    )}
                  </View>
                  {index < timelineSteps.length - 1 && (
                    <View style={[
                      styles.timelineLine,
                      (isCompleted || isCurrent) && styles.timelineLineActive,
                    ]} />
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={[
                    styles.timelineLabel,
                    (isCompleted || isCurrent) && styles.timelineLabelActive,
                  ]}>
                    {step.label}
                  </Text>
                  {step.date && (
                    <Text style={styles.timelineDate}>
                      {new Date(step.date).toLocaleString()}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Order Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Items ({order.itemCount || order.items?.length || 0})</Text>
        {order.items?.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.orderItem}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.product?._id || item.product?.id })}
          >
            <Image source={{ uri: getProductImage(item) }} style={styles.itemImage} />
            <View style={styles.itemDetails}>
              <Text style={styles.itemName} numberOfLines={2}>{getProductName(item)}</Text>
              {getProductVariantInfo(item) ? (
                <Text style={styles.itemVariant}>{getProductVariantInfo(item)}</Text>
              ) : null}
              <View style={styles.itemMeta}>
                <Text style={styles.itemPrice}>
                  ${getProductPrice(item).toFixed(2)}
                </Text>
                <Text style={styles.itemQuantity}>x{item.quantity}</Text>
                <Text style={styles.itemTotal}>
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Shipping Address */}
      {(order.shippingAddress || order.shippingAddress) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressName}>
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}
            </Text>
            <Text style={styles.addressText}>{order.shippingAddress.street}</Text>
            {order.shippingAddress.apartment ? (
              <Text style={styles.addressText}>{order.shippingAddress.apartment}</Text>
            ) : null}
            <Text style={styles.addressText}>
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
            </Text>
            <Text style={styles.addressText}>{order.shippingAddress.country}</Text>
            <Text style={styles.addressPhone}>{order.shippingAddress.phone}</Text>
          </View>
        </View>
      )}

      {/* Payment Method */}
      {order.payment && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentCard}>
            <Icon name="card-outline" size={24} color={colors.primary} />
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentName}>
                {order.payment.method === 'stripe' ? 'Credit/Debit Card' : order.payment.method}
              </Text>
              <Text style={styles.paymentDetails}>
                Status: {order.payment.status}
              </Text>
              {order.payment.transactionId && (
                <Text style={styles.paymentDetails}>
                  Transaction ID: {order.payment.transactionId}
                </Text>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Order Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>
              ${(order.subtotal || order.subtotal).toFixed(2)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.summaryValue}>
              {order.shipping === 0 ? 'Free' : `$${(order.shipping || 0).toFixed(2)}`}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax</Text>
            <Text style={styles.summaryValue}>${(order.tax || 0).toFixed(2)}</Text>
          </View>
          {(order.discount || 0) > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Discount</Text>
              <Text style={styles.summaryValue}>-${(order.discount || 0).toFixed(2)}</Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              ${(order.total || order.total).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        {(orderStatus === 'pending' || orderStatus === 'confirmed') && order.isCancellable !== false && (
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
            <Icon name="close-outline" size={20} color={colors.error} />
            <Text style={styles.cancelButtonText}>Cancel Order</Text>
          </TouchableOpacity>
        )}

        {(orderStatus === 'shipped' || orderStatus === 'processing') && (
          <TouchableOpacity style={styles.trackButton} onPress={handleTrackOrder}>
            <Icon name="location-outline" size={20} color={colors.white} />
            <Text style={styles.trackButtonText}>Track Order</Text>
          </TouchableOpacity>
        )}

        {orderStatus === 'delivered' && (
          <TouchableOpacity style={styles.reorderButton} onPress={handleReorder}>
            <Icon name="repeat-outline" size={20} color={colors.white} />
            <Text style={styles.reorderButtonText}>Reorder</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.supportButton} onPress={handleContactSupport}>
          <Icon name="help-buoy-outline" size={20} color={colors.primary} />
          <Text style={styles.supportButtonText}>Contact Support</Text>
        </TouchableOpacity>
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
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  timeline: {
    marginLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 60,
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
  timelineDotActive: {
    backgroundColor: colors.success,
  },
  timelineLine: {
    position: 'absolute',
    top: 16,
    width: 2,
    height: 44,
    backgroundColor: colors.gray300,
  },
  timelineLineActive: {
    backgroundColor: colors.success,
  },
  timelineContent: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 16,
  },
  timelineLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  timelineLabelActive: {
    color: colors.textPrimary,
    fontWeight: '500',
  },
  timelineDate: {
    fontSize: 12,
    color: colors.gray400,
  },
  orderItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: colors.gray100,
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  itemVariant: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
  },
  itemQuantity: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 12,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginLeft: 'auto',
  },
  addressCard: {
    backgroundColor: colors.gray50,
    padding: 16,
    borderRadius: 8,
  },
  addressName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  addressText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  addressPhone: {
    fontSize: 14,
    color: colors.textPrimary,
    marginTop: 8,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    padding: 16,
    borderRadius: 8,
  },
  paymentInfo: {
    marginLeft: 12,
    flex: 1,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  paymentDetails: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  summaryCard: {
    backgroundColor: colors.gray50,
    padding: 16,
    borderRadius: 8,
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
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  actionSection: {
    padding: 16,
    paddingBottom: 32,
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
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  reorderButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: colors.white,
    fontWeight: 'bold',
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
});

export default OrderDetailScreen;