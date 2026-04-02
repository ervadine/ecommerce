// screens/CancelOrderScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Image,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { colors } from '../constants/colors';
import { fetchOrders, selectOrders, selectOrderLoading, selectOrderPagination, cancelOrder, selectOrderCancelling } from '../store/redux/orderSlice';
import { selectUser } from '../store/redux/authSlice';
import styles from '../styles/cancelOrderStyles';

const CancelOrderScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const orders = useSelector(selectOrders) || []; // Add fallback empty array
  const loading = useSelector(selectOrderLoading);
  const pagination = useSelector(selectOrderPagination);
  const cancellingOrderId = useSelector(selectOrderCancelling);

  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false); // Local loading state for cancel button

  // Fetch cancellable orders on mount
  useEffect(() => {
    fetchCancellableOrders();
  }, []);

  const fetchCancellableOrders = async () => {
    try {
      await dispatch(fetchOrders({ page: 1, limit: 100 })).unwrap();
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  // Check if order can be cancelled with safety checks
  const canCancelOrder = (order) => {
    if (!order) return false;
    const cancellableStatuses = ['pending', 'confirmed', 'processing', 'packaging', 'payment_received'];
    return cancellableStatuses.includes(order.status?.toLowerCase());
  };

  // Get cancellable orders only with safety checks
  const cancellableOrders = Array.isArray(orders) 
    ? orders.filter(order => order && canCancelOrder(order))
    : [];

  const getOrderStatusColor = (status) => {
    if (!status) return colors.gray500;
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pending':
        return colors.warning;
      case 'confirmed':
        return colors.info;
      case 'processing':
        return colors.primary;
      case 'packaging':
        return colors.secondary;
      case 'shipped':
        return colors.success;
      case 'delivered':
        return colors.success;
      case 'cancelled':
        return colors.error;
      default:
        return colors.gray500;
    }
  };

  const getOrderStatusText = (status) => {
    if (!status) return 'Unknown';
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Confirmed';
      case 'processing':
        return 'Processing';
      case 'packaging':
        return 'Packaging';
      case 'shipped':
        return 'Shipped';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const getOrderItemImage = (item) => {
    try {
      if (!item) return null;
      
      const variantColorValue = item.variant?.colorValue;
      
      if (!variantColorValue) {
        return item.product?.colors?.availableColors?.[0]?.images?.[0]?.url || 
               item.product?.colorsWithPrice?.[0]?.images?.[0]?.url || 
               null;
      }
      
      const foundColor = item.product?.colors?.availableColors?.find(
        color => color.value === variantColorValue || 
                color.hexCode === variantColorValue
      );
      
      if (foundColor) {
        const primaryImage = foundColor.images?.find(img => img.isPrimary);
        return primaryImage?.url || foundColor.images?.[0]?.url;
      }
      
      const foundColorWithPrice = item.product?.colorsWithPrice?.find(
        color => color.value === variantColorValue || 
                color.hexCode === variantColorValue
      );
      
      if (foundColorWithPrice) {
        const primaryImage = foundColorWithPrice.images?.find(img => img.isPrimary);
        return primaryImage?.url || foundColorWithPrice.images?.[0]?.url;
      }
      
      return item.product?.colors?.availableColors?.[0]?.images?.[0]?.url || 
             item.product?.colorsWithPrice?.[0]?.images?.[0]?.url || 
             null;
    } catch (err) {
      console.error('Error getting order item image:', err);
      return null;
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    
    if (!cancelReason.trim()) {
      Alert.alert('Reason Required', 'Please provide a reason for cancelling this order.');
      return;
    }
    
    // Start loading
    setIsCancelling(true);
    
    try {
      await dispatch(cancelOrder({
        orderId: selectedOrder._id || selectedOrder.id,
        reason: cancelReason
      })).unwrap();
      
      // Stop loading on success
      setIsCancelling(false);
      
      Alert.alert(
        'Order Cancelled',
        'Your order has been cancelled successfully. Any payment will be refunded according to our refund policy.',
        [
          {
            text: 'OK',
            onPress: () => {
              setCancelModalVisible(false);
              setSelectedOrder(null);
              setCancelReason('');
              fetchCancellableOrders();
            },
          },
        ]
      );
    } catch (error) {
      // Stop loading on error
      setIsCancelling(false);
      Alert.alert('Error', error.message || 'Failed to cancel order. Please try again.');
    }
  };

  const openCancelModal = (order) => {
    if (cancellingOrderId === (order._id || order.id) || isCancelling) return;
    setSelectedOrder(order);
    setCancelModalVisible(true);
  };

  const toggleOrderDetails = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchCancellableOrders();
    setRefreshing(false);
  }, []);

  const renderOrderItem = ({ item: order }) => {
    // Safety check for order
    if (!order) return null;
    
    const orderId = order._id || order.id;
    const isExpanded = expandedOrderId === orderId;
    const isOrderCancelling = cancellingOrderId === orderId;
    
    return (
      <View style={styles.orderCard}>
        {/* Order Header */}
        <TouchableOpacity
          style={styles.orderHeader}
          onPress={() => toggleOrderDetails(orderId)}
          activeOpacity={0.7}
        >
          <View style={styles.orderHeaderLeft}>
            <Icon name="receipt-outline" size={20} color={colors.primary} />
            <View style={styles.orderInfo}>
              <Text style={styles.orderNumber}>
                Order #{order.orderNumber || orderId?.slice(-8) || 'N/A'}
              </Text>
              <Text style={styles.orderDate}>
                {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Unknown date'}
              </Text>
            </View>
          </View>
          <View style={styles.orderHeaderRight}>
            <View style={[styles.statusBadge, { backgroundColor: getOrderStatusColor(order.status) + '15' }]}>
              <Text style={[styles.statusText, { color: getOrderStatusColor(order.status) }]}>
                {getOrderStatusText(order.status)}
              </Text>
            </View>
            <Icon
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.gray400}
            />
          </View>
        </TouchableOpacity>

        {/* Order Items */}
        {isExpanded && (
          <View style={styles.orderDetails}>
            {order.items?.map((item, index) => (
              <View key={index} style={styles.orderItem}>
                {getOrderItemImage(item) ? (
                  <Image
                    source={{ uri: getOrderItemImage(item) }}
                    style={styles.itemImage}
                    onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
                  />
                ) : (
                  <View style={[styles.itemImage, styles.itemImagePlaceholder]}>
                    <Icon name="image-outline" size={24} color={colors.gray400} />
                  </View>
                )}
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.product?.name || item.name || 'Product'}
                  </Text>
                  {item.selectedColor && (
                    <Text style={styles.itemVariant}>
                      Color: {item.selectedColor.name}
                    </Text>
                  )}
                  {item.selectedSize && (
                    <Text style={styles.itemVariant}>
                      Size: {item.selectedSize.displayText || item.selectedSize.value}
                    </Text>
                  )}
                  <Text style={styles.itemQuantity}>
                    Qty: {item.quantity || 0} × ${((item.price || 0)).toFixed(2)}
                  </Text>
                </View>
                <Text style={styles.itemPrice}>
                  ${(((item.price || 0) * (item.quantity || 1))).toFixed(2)}
                </Text>
              </View>
            ))}

            {/* Order Summary */}
            <View style={styles.orderSummary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>${(order.subtotal || 0).toFixed(2)}</Text>
              </View>
              {(order.shippingCost || 0) > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Shipping</Text>
                  <Text style={styles.summaryValue}>${(order.shippingCost || 0).toFixed(2)}</Text>
                </View>
              )}
              {(order.tax || 0) > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tax</Text>
                  <Text style={styles.summaryValue}>${(order.tax || 0).toFixed(2)}</Text>
                </View>
              )}
              {(order.discount || 0) > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Discount</Text>
                  <Text style={[styles.summaryValue, styles.discountValue]}>
                    -${(order.discount || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>${(order.total || 0).toFixed(2)}</Text>
              </View>
            </View>

            {/* Cancel Button */}
            <TouchableOpacity
              style={[styles.cancelButton, (isOrderCancelling || isCancelling) && styles.cancelButtonDisabled]}
              onPress={() => openCancelModal(order)}
              disabled={isOrderCancelling || isCancelling}
            >
              {(isOrderCancelling || (isCancelling && selectedOrder?._id === orderId)) ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <>
                  <Icon name="close-circle-outline" size={20} color={colors.white} />
                  <Text style={styles.cancelButtonText}>Cancel Order</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="checkmark-circle-outline" size={80} color={colors.gray300} />
      <Text style={styles.emptyTitle}>No Orders to Cancel</Text>
      <Text style={styles.emptySubtitle}>
        You don't have any pending orders that can be cancelled.
        Orders can only be cancelled if they haven't been shipped yet.
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => navigation?.navigate('HomeTab')}
      >
        <Text style={styles.shopButtonText}>Continue Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  // Add a loading state
  if (loading && !refreshing && cancellableOrders.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cancellableOrders}
        renderItem={renderOrderItem}
        keyExtractor={(item, index) => (item?._id || item?.id || index.toString())}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={cancellableOrders.length === 0 ? styles.emptyList : styles.listContent}
        showsVerticalScrollIndicator={false}
        // Add these for better performance
        removeClippedSubviews={true}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
      />

      {/* Cancel Reason Modal */}
      <Modal
        visible={cancelModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          if (!isCancelling) {
            setCancelModalVisible(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cancel Order</Text>
              {!isCancelling && (
                <TouchableOpacity onPress={() => setCancelModalVisible(false)}>
                  <Icon name="close" size={24} color={colors.gray500} />
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.modalSubtitle}>
              Are you sure you want to cancel this order?
            </Text>
            
            <View style={styles.modalInputGroup}>
              <Text style={styles.modalLabel}>Reason for cancellation (optional)</Text>
              <TextInput
                style={styles.modalTextArea}
                placeholder="Please tell us why you're cancelling..."
                value={cancelReason}
                onChangeText={setCancelReason}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                editable={!isCancelling}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setCancelModalVisible(false)}
                disabled={isCancelling}
              >
                <Text style={styles.modalCancelButtonText}>Keep Order</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton, isCancelling && styles.cancelButtonDisabled]}
                onPress={handleCancelOrder}
                disabled={isCancelling}
              >
                {isCancelling ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <Text style={styles.modalConfirmButtonText}>Yes, Cancel</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CancelOrderScreen;