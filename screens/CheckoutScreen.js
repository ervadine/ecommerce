// screens/CheckoutScreen.js - Updated with StripeProvider
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { StripeProvider, useStripe } from '@stripe/stripe-react-native'; // Added StripeProvider import
import { colors } from '../constants/colors';
import { fetchCart, clearCart, selectCartItems, selectCartLoading, selectCartTotal } from '../store/redux/cartSlice';
import { 
  createOrder, 
  createPaymentIntent, 
  confirmPayment,
  clearPaymentIntent,
  selectPaymentIntent,
  selectOrderCreating,
  selectOrderError,
  clearError
} from '../store/redux/orderSlice';
import { selectUser } from '../store/redux/authSlice';
import { useUserProfile } from '../hooks/useUserProfile';
import styles from '../styles/checkoutStyles';

// Stripe Public Key - Use environment variable or fallback
const STRIPE_PUBLIC_KEY = process.env.REACT_APP_STRIPE_PUBLIC_KEY || 'pk_test_51SeG8aR73LURV6aZocBXIE5osd9IXJ6ufiemXH6VDoJvT5kMgmHZTmgsrxvoLK9V6B0IqbwuxB9s1AEFYwYcBYpu00yO2w4K8A';

const CheckoutScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { initPaymentSheet, presentPaymentSheet } = useStripe(); // Now using Stripe from context
  
  const user = useSelector(selectUser);
  const cartItems = useSelector(selectCartItems) || [];
  const cartLoading = useSelector(selectCartLoading);
  const cartTotal = useSelector(selectCartTotal);
  const paymentIntent = useSelector(selectPaymentIntent);
  const orderCreating = useSelector(selectOrderCreating);
  const orderError = useSelector(selectOrderError);

  const {
    addresses,
    defaultAddress,
    paymentCards,
    fetchPaymentCards,
    addPaymentCard,
    setDefaultPaymentCard,
    deletePaymentCard,
  } = useUserProfile();

  const [step, setStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedPaymentCard, setSelectedPaymentCard] = useState(null);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [orderNotes, setOrderNotes] = useState('');
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newCardDetails, setNewCardDetails] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryMonth: '',
    expiryYear: '',
    cvc: '',
  });
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSheetReady, setPaymentSheetReady] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);

  const creatingPaymentIntentRef = useRef(false);
  const lastPaymentIntentData = useRef(null);

  const shippingMethods = [
    { id: 'standard', name: 'Standard Shipping', price: 4.99, days: '5-7 business days' },
    { id: 'express', name: 'Express Shipping', price: 12.99, days: '2-3 business days' },
    { id: 'overnight', name: 'Overnight Shipping', price: 19.99, days: 'Next business day' },
  ];

  useEffect(() => {
    dispatch(fetchCart());
    dispatch(clearError());
    
    if (user?._id) {
      fetchPaymentCards();
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const defaultAddr = addresses.find(addr => addr.isDefault) || addresses[0];
      setSelectedAddress(defaultAddr);
    }
  }, [addresses]);

  useEffect(() => {
    if (paymentCards.length > 0 && !selectedPaymentCard) {
      const defaultCard = paymentCards.find(card => card.isDefault) || paymentCards[0];
      setSelectedPaymentCard(defaultCard);
    }
  }, [paymentCards]);

  const calculateTotals = useCallback(() => {
    const subtotal = cartItems.reduce((sum, item) => {
      return sum + (item.price || 0) * (item.quantity || 1);
    }, 0);

    const shipping = shippingMethods.find(m => m.id === shippingMethod)?.price || 4.99;
    const tax = (subtotal + shipping) * 0.1;
    const total = subtotal + shipping + tax;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      shipping: parseFloat(shipping.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      qualifiesForFreeShipping: subtotal >= 100,
    };
  }, [cartItems, shippingMethod]);

  const totals = calculateTotals();

  const createPaymentIntentHandler = useCallback(async (force = false) => {
    if (step !== 3) return;
    if (cartItems.length === 0) return;
    if (!selectedAddress) {
      Alert.alert('Error', 'Please select a shipping address');
      return;
    }

    if (creatingPaymentIntentRef.current && !force) return;

    const requestKey = `${Math.round(totals.total * 100)}_${selectedAddress.zipCode}`;

    if (lastPaymentIntentData.current?.key === requestKey && !force && paymentIntent?.clientSecret) {
      console.log('✅ Using cached payment intent');
      setClientSecret(paymentIntent.clientSecret);
      setPaymentSheetReady(true);
      return;
    }

    creatingPaymentIntentRef.current = true;

    try {
      dispatch(clearPaymentIntent());

      const shippingAddressForPayment = {
        firstName: selectedAddress.firstName || user?.firstName || '',
        lastName: selectedAddress.lastName || user?.lastName || '',
        email: user?.email || '',
        phone: selectedAddress.phone || user?.phone || '',
        street: selectedAddress.street,
        apt: selectedAddress.apt || '',
        city: selectedAddress.city,
        state: selectedAddress.state,
        zipCode: selectedAddress.zipCode,
        country: selectedAddress.country || 'US',
      };

      const orderDataForBackend = {
        total: totals.total,
        subtotal: totals.subtotal,
        tax: totals.tax,
        shipping: totals.shipping,
        shippingAddress: shippingAddressForPayment,
        shippingMethod: shippingMethod,
        paymentMethod: 'stripe',
        items: cartItems.map(item => ({
          productId: item.product?._id || item.productId,
          colorValue: item.selectedColor,
          sizeValue: item.selectedSize,
          quantity: item.quantity,
          price: item.price,
        })),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      };

      const result = await dispatch(createPaymentIntent({
        orderData: orderDataForBackend,
        paymentMethod: 'stripe'
      })).unwrap();

      if (result.clientSecret) {
        setClientSecret(result.clientSecret);
        setPaymentSheetReady(true);
        
        lastPaymentIntentData.current = {
          key: requestKey,
          paymentIntentId: result.paymentIntentId,
          clientSecret: result.clientSecret,
          amount: totals.total,
        };

        // Initialize payment sheet
        const { error: initError } = await initPaymentSheet({
          paymentIntentClientSecret: result.clientSecret,
          merchantDisplayName: 'Your Store Name',
          defaultBillingDetails: {
            name: `${shippingAddressForPayment.firstName} ${shippingAddressForPayment.lastName}`,
            email: shippingAddressForPayment.email,
            phone: shippingAddressForPayment.phone,
            address: {
              line1: shippingAddressForPayment.street,
              line2: shippingAddressForPayment.apt,
              city: shippingAddressForPayment.city,
              state: shippingAddressForPayment.state,
              postalCode: shippingAddressForPayment.zipCode,
              country: shippingAddressForPayment.country,
            },
          },
        });

        if (initError) {
          console.error('❌ Payment sheet init error:', initError);
          Alert.alert('Error', 'Failed to initialize payment. Please try again.');
          setPaymentSheetReady(false);
        }
      } else {
        throw new Error('No client secret received');
      }
    } catch (error) {
      console.error('❌ Failed to create payment intent:', error);
      Alert.alert('Payment Error', error.message || 'Failed to initialize payment. Please try again.');
    } finally {
      creatingPaymentIntentRef.current = false;
    }
  }, [dispatch, totals, cartItems, selectedAddress, shippingMethod, step, paymentIntent, initPaymentSheet, user]);

  useEffect(() => {
    if (step === 3 && selectedAddress && cartItems.length > 0 && !creatingPaymentIntentRef.current) {
      const timer = setTimeout(() => {
        createPaymentIntentHandler();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [step, selectedAddress, totals.total, shippingMethod, cartItems.length]);

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      Alert.alert('Error', 'Please select a shipping address');
      return;
    }

    if (!selectedPaymentCard && paymentCards.length === 0) {
      Alert.alert('Error', 'Please add a payment method');
      return;
    }

    setIsProcessingPayment(true);

    try {
      // Present payment sheet
      const { error: paymentError } = await presentPaymentSheet();

      if (paymentError) {
        console.error('❌ Payment error:', paymentError);
        Alert.alert('Payment Failed', paymentError.message || 'Payment could not be processed. Please try again.');
        setIsProcessingPayment(false);
        return;
      }

      // Payment successful - create order
      console.log('✅ Payment successful, creating order...');

      const orderItems = cartItems.map(item => ({
        productId: item.product?._id || item.productId,
        colorValue: item.selectedColor,
        sizeValue: item.selectedSize,
        quantity: item.quantity,
        price: item.price
      }));

      const orderData = {
        items: orderItems,
        shippingAddress: {
          firstName: selectedAddress.firstName || user?.firstName || '',
          lastName: selectedAddress.lastName || user?.lastName || '',
          email: user?.email || '',
          phone: selectedAddress.phone || user?.phone || '',
          street: selectedAddress.street,
          apartment: selectedAddress.apt || '',
          city: selectedAddress.city,
          state: selectedAddress.state,
          zipCode: selectedAddress.zipCode,
          country: selectedAddress.country || 'US',
        },
        shippingMethod,
        paymentMethod: 'stripe',
        orderTotals: totals,
        notes: orderNotes,
        paymentIntentId: lastPaymentIntentData.current?.paymentIntentId,
      };

      const orderResult = await dispatch(createOrder(orderData)).unwrap();

      if (orderResult.success) {
        // Confirm payment in backend
        await dispatch(confirmPayment({
          orderId: orderResult.order?._id,
          paymentIntentId: lastPaymentIntentData.current?.paymentIntentId
        })).unwrap();

        // Clear cart
        await dispatch(clearCart()).unwrap();

        Alert.alert(
          'Order Placed Successfully!',
          `Your order #${orderResult.order?.orderNumber} has been placed successfully.`,
          [
            {
              text: 'View Orders',
              onPress: () => navigation.navigate('OrdersTab')
            },
            {
              text: 'Continue Shopping',
              onPress: () => navigation.navigate('HomeTab')
            }
          ]
        );

        dispatch(clearPaymentIntent());
        setPaymentSheetReady(false);
      } else {
        throw new Error('Order creation failed');
      }
    } catch (error) {
      console.error('❌ Order placement error:', error);
      Alert.alert(
        'Order Failed',
        error.message || 'Failed to place order. Please try again.'
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleAddCard = async () => {
    if (!newCardDetails.cardNumber || !newCardDetails.cardholderName || 
        !newCardDetails.expiryMonth || !newCardDetails.expiryYear || !newCardDetails.cvc) {
      Alert.alert('Error', 'Please fill in all card details');
      return;
    }

    try {
      const cardData = {
        cardNumber: newCardDetails.cardNumber.replace(/\s/g, ''),
        cardholderName: newCardDetails.cardholderName,
        expiryMonth: parseInt(newCardDetails.expiryMonth),
        expiryYear: parseInt(newCardDetails.expiryYear),
        cvc: newCardDetails.cvc,
      };

      await addPaymentCard(cardData);
      
      Alert.alert('Success', 'Payment card added successfully');
      setShowAddCardModal(false);
      setNewCardDetails({
        cardNumber: '',
        cardholderName: '',
        expiryMonth: '',
        expiryYear: '',
        cvc: '',
      });
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to add payment card');
    }
  };

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : text;
  };

  const getCardIcon = (cardType) => {
    switch (cardType?.toLowerCase()) {
      case 'visa':
        return 'card-outline';
      case 'mastercard':
        return 'card-outline';
      case 'amex':
        return 'card-outline';
      default:
        return 'card-outline';
    }
  };

  const renderStep1 = () => (
    <View>
      <Text style={styles.sectionTitle}>Shipping Address</Text>
      
      {addresses.map((address) => (
        <TouchableOpacity
          key={address._id}
          style={[
            styles.addressCard,
            selectedAddress?._id === address._id && styles.selectedCard,
          ]}
          onPress={() => setSelectedAddress(address)}
        >
          <View style={styles.addressHeader}>
            <Text style={styles.addressName}>
              {address.firstName || user?.firstName} {address.lastName || user?.lastName}
            </Text>
            {address.isDefault && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultText}>Default</Text>
              </View>
            )}
          </View>
          <Text style={styles.addressText}>{address.street}</Text>
          {address.apt && <Text style={styles.addressText}>{address.apt}</Text>}
          <Text style={styles.addressText}>
            {address.city}, {address.state} {address.zipCode}
          </Text>
          <Text style={styles.addressText}>{address.country}</Text>
          <Text style={styles.addressPhone}>{address.phone || user?.phone}</Text>
          
          {selectedAddress?._id === address._id && (
            <View style={styles.selectedIcon}>
              <Icon name="checkmark-circle" size={24} color={colors.primary} />
            </View>
          )}
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddEditAddress')}
      >
        <Icon name="add-circle-outline" size={20} color={colors.primary} />
        <Text style={styles.addButtonText}>Add New Address</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, styles.shippingTitle]}>Shipping Method</Text>
      
      {shippingMethods.map((method) => (
        <TouchableOpacity
          key={method.id}
          style={[
            styles.methodCard,
            shippingMethod === method.id && styles.selectedCard,
          ]}
          onPress={() => setShippingMethod(method.id)}
        >
          <View style={styles.methodInfo}>
            <Text style={styles.methodName}>{method.name}</Text>
            <Text style={styles.methodDays}>{method.days}</Text>
          </View>
          <Text style={styles.methodPrice}>
            {method.price === 0 ? 'Free' : `$${method.price.toFixed(2)}`}
          </Text>
          {shippingMethod === method.id && (
            <View style={styles.selectedIcon}>
              <Icon name="checkmark-circle" size={24} color={colors.primary} />
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.sectionTitle}>Payment Method</Text>
      
      {paymentCards.map((card) => (
        <TouchableOpacity
          key={card._id}
          style={[
            styles.paymentCard,
            selectedPaymentCard?._id === card._id && styles.selectedCard,
          ]}
          onPress={() => setSelectedPaymentCard(card)}
        >
          <View style={styles.paymentHeader}>
            <Icon name={getCardIcon(card.cardType)} size={24} color={colors.primary} />
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentName}>{card.cardholderName}</Text>
              <Text style={styles.paymentDetails}>
                •••• •••• •••• {card.lastFourDigits}
              </Text>
              <Text style={styles.paymentExpiry}>
                Expires: {card.expiryMonth}/{card.expiryYear}
              </Text>
            </View>
            {card.isDefault && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultText}>Default</Text>
              </View>
            )}
          </View>
          
          {selectedPaymentCard?._id === card._id && (
            <View style={styles.selectedIcon}>
              <Icon name="checkmark-circle" size={24} color={colors.primary} />
            </View>
          )}
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowAddCardModal(true)}
      >
        <Icon name="add-circle-outline" size={20} color={colors.primary} />
        <Text style={styles.addButtonText}>Add New Card</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Order Notes (Optional)</Text>
      <TextInput
        style={styles.notesInput}
        placeholder="Add notes for your order..."
        value={orderNotes}
        onChangeText={setOrderNotes}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Text style={styles.sectionTitle}>Review Order</Text>
      
      {/* Shipping Address */}
      <View style={styles.reviewSection}>
        <View style={styles.reviewHeader}>
          <Text style={styles.reviewLabel}>Shipping Address</Text>
          <TouchableOpacity onPress={() => setStep(1)}>
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.reviewName}>
          {selectedAddress?.firstName || user?.firstName} {selectedAddress?.lastName || user?.lastName}
        </Text>
        <Text style={styles.reviewText}>{selectedAddress?.street}</Text>
        <Text style={styles.reviewText}>
          {selectedAddress?.city}, {selectedAddress?.state} {selectedAddress?.zipCode}
        </Text>
        <Text style={styles.reviewText}>{selectedAddress?.phone || user?.phone}</Text>
      </View>

      {/* Payment Method */}
      <View style={styles.reviewSection}>
        <View style={styles.reviewHeader}>
          <Text style={styles.reviewLabel}>Payment Method</Text>
          <TouchableOpacity onPress={() => setStep(2)}>
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.reviewPayment}>
          <Icon name={getCardIcon(selectedPaymentCard?.cardType)} size={20} color={colors.primary} />
          <Text style={styles.reviewPaymentText}>
            {selectedPaymentCard?.cardholderName} •••• {selectedPaymentCard?.lastFourDigits}
          </Text>
        </View>
      </View>

      {/* Shipping Method */}
      <View style={styles.reviewSection}>
        <View style={styles.reviewHeader}>
          <Text style={styles.reviewLabel}>Shipping Method</Text>
          <TouchableOpacity onPress={() => setStep(1)}>
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.reviewText}>
          {shippingMethods.find(m => m.id === shippingMethod)?.name}
        </Text>
        <Text style={styles.reviewText}>
          ${shippingMethods.find(m => m.id === shippingMethod)?.price?.toFixed(2) || '0.00'}
        </Text>
      </View>

      {/* Order Items */}
      <View style={styles.reviewSection}>
        <Text style={styles.reviewLabel}>Order Items</Text>
        {cartItems.map((item, index) => (
          <View key={index} style={styles.reviewItem}>
            <View style={styles.reviewItemInfo}>
              <Text style={styles.reviewItemName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.reviewItemMeta}>
                {item.selectedColor && `${item.selectedColor}`} {item.selectedSize && `- ${item.selectedSize}`} x{item.quantity}
              </Text>
            </View>
            <Text style={styles.reviewItemPrice}>
              ${(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        ))}
      </View>

      {/* Order Summary */}
      <View style={styles.reviewSection}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>${totals.subtotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={styles.summaryValue}>${totals.shipping.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tax</Text>
          <Text style={styles.summaryValue}>${totals.tax.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${totals.total.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );

  if (cartLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="cart-outline" size={80} color={colors.gray300} />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>
          Add some products to your cart before checking out
        </Text>
        <TouchableOpacity
          style={styles.shopButton}
          onPress={() => navigation.navigate('HomeTab')}
        >
          <Text style={styles.shopButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <StripeProvider publishableKey={STRIPE_PUBLIC_KEY}>
      <View style={styles.container}>
        {/* Progress Steps */}
        <View style={styles.progressContainer}>
          {[1, 2, 3].map((i) => (
            <React.Fragment key={i}>
              <TouchableOpacity
                style={styles.progressStep}
                onPress={() => i < step && setStep(i)}
                disabled={i >= step}
              >
                <View style={[
                  styles.progressCircle,
                  i <= step && styles.progressCircleActive,
                ]}>
                  {i < step ? (
                    <Icon name="checkmark" size={16} color={colors.white} />
                  ) : (
                    <Text style={[
                      styles.progressText,
                      i <= step && styles.progressTextActive,
                    ]}>{i}</Text>
                  )}
                </View>
                <Text style={styles.progressLabel}>
                  {i === 1 ? 'Shipping' : i === 2 ? 'Payment' : 'Review'}
                </Text>
              </TouchableOpacity>
              {i < 3 && (
                <View style={[
                  styles.progressLine,
                  i < step && styles.progressLineActive,
                ]} />
              )}
            </React.Fragment>
          ))}
        </View>

        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </ScrollView>

        {/* Bottom Bar */}
        <View style={styles.bottomBar}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>
              ${totals.total.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.buttonContainer}>
            {step > 1 && (
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setStep(step - 1)}
              >
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              style={[
                styles.nextButton, 
                step === 3 && styles.placeOrderButton,
                (step === 3 && (!paymentSheetReady || isProcessingPayment)) && styles.disabledButton
              ]}
              onPress={step === 3 ? handlePlaceOrder : () => setStep(step + 1)}
              disabled={step === 3 && (!paymentSheetReady || isProcessingPayment)}
            >
              {isProcessingPayment ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={styles.nextButtonText}>
                  {step === 3 ? 'Place Order' : 'Continue'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <Modal
          visible={showAddCardModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddCardModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add New Card</Text>
                <TouchableOpacity onPress={() => setShowAddCardModal(false)}>
                  <Icon name="close" size={24} color={colors.gray500} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Card Number</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="1234 5678 9012 3456"
                  value={newCardDetails.cardNumber}
                  onChangeText={(text) => setNewCardDetails({...newCardDetails, cardNumber: formatCardNumber(text)})}
                  keyboardType="numeric"
                  maxLength={19}
                />
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Cardholder Name</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="John Doe"
                  value={newCardDetails.cardholderName}
                  onChangeText={(text) => setNewCardDetails({...newCardDetails, cardholderName: text})}
                />
              </View>

              <View style={styles.modalRow}>
                <View style={[styles.modalInputGroup, styles.modalHalfInput]}>
                  <Text style={styles.modalLabel}>Expiry Month</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="MM"
                    value={newCardDetails.expiryMonth}
                    onChangeText={(text) => setNewCardDetails({...newCardDetails, expiryMonth: text})}
                    keyboardType="numeric"
                    maxLength={2}
                  />
                </View>

                <View style={[styles.modalInputGroup, styles.modalHalfInput]}>
                  <Text style={styles.modalLabel}>Expiry Year</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="YYYY"
                    value={newCardDetails.expiryYear}
                    onChangeText={(text) => setNewCardDetails({...newCardDetails, expiryYear: text})}
                    keyboardType="numeric"
                    maxLength={4}
                  />
                </View>
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>CVC</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="123"
                  value={newCardDetails.cvc}
                  onChangeText={(text) => setNewCardDetails({...newCardDetails, cvc: text})}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalCancelButton]}
                  onPress={() => setShowAddCardModal(false)}
                >
                  <Text style={styles.modalCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalConfirmButton]}
                  onPress={handleAddCard}
                >
                  <Text style={styles.modalConfirmButtonText}>Add Card</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </StripeProvider>
  );
};

export default CheckoutScreen;