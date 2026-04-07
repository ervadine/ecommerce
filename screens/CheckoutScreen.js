// screens/CheckoutScreen.js - Fixed saved card payment flow with proper navigation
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
  Image
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { useStripe } from '@stripe/stripe-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import { fetchCart, clearCart, selectCartItems, selectCartLoading } from '../store/redux/cartSlice';
import {
  createOrder,
  createPaymentIntent,
  confirmPayment,
  clearPaymentIntent,
  clearError
} from '../store/redux/orderSlice';
import { selectUser, selectPaymentCards } from '../store/redux/authSlice';
import { useUserProfile } from '../hooks/useUserProfile';
import styles from '../styles/checkoutStyles';

const CheckoutScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const insets = useSafeAreaInsets();

  const user = useSelector(selectUser);
  const paymentCards = useSelector(selectPaymentCards);
  const cartItems = useSelector(selectCartItems) || [];
  const cartLoading = useSelector(selectCartLoading);

  const {
    addresses,
    fetchPaymentCards,
    loading: profileLoading,
  } = useUserProfile();

  const [step, setStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedPaymentCard, setSelectedPaymentCard] = useState(null);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [orderNotes, setOrderNotes] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [useSavedCard, setUseSavedCard] = useState(true);
  const [paymentSheetReady, setPaymentSheetReady] = useState(false);
  const [showMobileSteps, setShowMobileSteps] = useState(false);

  const creatingIntentRef = useRef(false);
  const paymentDataRef = useRef(null);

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
  }, [dispatch, user?._id]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const defaultAddr = addresses.find(addr => addr.isDefault) || addresses[0];
      setSelectedAddress(defaultAddr);
    }
  }, [addresses]);

  useEffect(() => {
    if (paymentCards.length > 0 && !selectedPaymentCard) {
      const defaultCard = paymentCards.find(card => card.isDefault === true);
      if (defaultCard) {
        console.log('✅ Using default payment card:', defaultCard.lastFourDigits);
        setSelectedPaymentCard(defaultCard);
      } else {
        console.log('⚠️ No default card found, using first available card');
        setSelectedPaymentCard(paymentCards[0]);
      }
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

  // Function to navigate to PaymentMethods screen (nested in ProfileTab)
  const navigateToPaymentMethods = () => {
    // Navigate to ProfileTab first, then to PaymentMethods screen
    navigation.navigate('Profile', {
      screen: 'PaymentMethods'
    });
  };

  const createPaymentIntentHandler = useCallback(async () => {
    if (creatingIntentRef.current) {
      console.log('⏭️ Already creating payment intent');
      return;
    }

    if (step !== 3) return;
    if (cartItems.length === 0) return;
    if (!selectedAddress) return;

    if (useSavedCard && !selectedPaymentCard) {
      console.log('⏭️ Waiting for payment card selection');
      return;
    }

    creatingIntentRef.current = true;

    try {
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

      const options = {};

      if (useSavedCard && selectedPaymentCard) {
        options.useSavedCard = true;
        options.savedPaymentMethodId = selectedPaymentCard.stripePaymentMethodId;

        console.log('🔄 Using saved card:', {
          lastFour: selectedPaymentCard.lastFourDigits,
          stripePaymentMethodId: selectedPaymentCard.stripePaymentMethodId
        });
      }

      const result = await dispatch(createPaymentIntent({
        orderData: orderDataForBackend,
        paymentMethod: 'stripe',
        options: options
      })).unwrap();

      console.log('📥 Backend response:', {
        success: !!result,
        hasClientSecret: !!result.clientSecret,
        hasPaymentIntentId: !!result.paymentIntentId,
        status: result.status,
        useSavedCard: result.useSavedCard
      });

      if (result.paymentIntentId) {
        paymentDataRef.current = {
          paymentIntentId: result.paymentIntentId,
          clientSecret: result.clientSecret,
          isSavedCard: useSavedCard,
          status: result.status
        };

        console.log('✅ Payment data stored:', {
          paymentIntentId: paymentDataRef.current.paymentIntentId,
          isSavedCard: paymentDataRef.current.isSavedCard,
          status: paymentDataRef.current.status
        });

        if (!useSavedCard && result.clientSecret) {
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
            paymentDataRef.current = null;
          } else {
            setPaymentSheetReady(true);
            console.log('✅ Payment sheet ready for new card');
          }
        } else if (useSavedCard) {
          console.log('✅ Saved card payment intent ready - no payment sheet needed');
          setPaymentSheetReady(true);
        }
      } else {
        throw new Error('No payment intent ID received');
      }
    } catch (error) {
      console.error('❌ Failed to create payment intent:', error);
      Alert.alert('Payment Error', error.message || 'Failed to initialize payment. Please try again.');
      paymentDataRef.current = null;
      setPaymentSheetReady(false);
    } finally {
      creatingIntentRef.current = false;
    }
  }, [dispatch, totals, cartItems, selectedAddress, shippingMethod, step, useSavedCard, selectedPaymentCard, user, initPaymentSheet]);

  useEffect(() => {
    let timeoutId;

    if (step === 3 && selectedAddress && cartItems.length > 0 && !creatingIntentRef.current && !paymentDataRef.current) {
      timeoutId = setTimeout(() => {
        createPaymentIntentHandler();
      }, 300);
    }

    if (step !== 3 && paymentDataRef.current) {
      paymentDataRef.current = null;
      setPaymentSheetReady(false);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [step, selectedAddress, cartItems.length, createPaymentIntentHandler]);

const handlePlaceOrder = async () => {
  if (!selectedAddress) {
    Alert.alert('Error', 'Please select a shipping address');
    return;
  }

  if (useSavedCard && !selectedPaymentCard && paymentCards.length === 0) {
    Alert.alert('Error', 'Please add a payment method');
    return;
  }

  if (!paymentDataRef.current) {
    Alert.alert('Error', 'Payment system is not ready. Please wait a moment and try again.');
    return;
  }

  setIsProcessingPayment(true);

  try {
    let paymentConfirmed = false;

    if (useSavedCard && selectedPaymentCard) {
      console.log('💳 Using saved card for payment - backend will handle charge');
      paymentConfirmed = true;
    } else if (!useSavedCard && paymentSheetReady) {
      console.log('💳 Presenting payment sheet for new card');
      
      const { error: paymentError } = await presentPaymentSheet();

      if (paymentError) {
        console.error('❌ Payment error:', paymentError);
        Alert.alert('Payment Failed', paymentError.message || 'Payment could not be processed. Please try again.');
        setIsProcessingPayment(false);
        return;
      }
      
      paymentConfirmed = true;
    }

    if (paymentConfirmed) {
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
        paymentIntentId: paymentDataRef.current.paymentIntentId,
        useSavedCard: useSavedCard,
        savedPaymentMethodId: useSavedCard && selectedPaymentCard ? (selectedPaymentCard.stripePaymentMethodId || selectedPaymentCard._id) : null,
      };

      console.log('📝 Creating order with data:', { 
        ...orderData, 
        savedPaymentMethodId: orderData.savedPaymentMethodId ? 'present' : null 
      });

      // Dispatch createOrder and unwrap the result
      const orderResult = await dispatch(createOrder(orderData)).unwrap();
      
      console.log('📦 Order creation response:', JSON.stringify(orderResult, null, 2));

      // Check if order was created successfully
      if (orderResult && orderResult.success === true) {
        const createdOrder = orderResult.order || orderResult.data?.order;
        
        if (!createdOrder) {
          throw new Error('Order created but no order data received');
        }

        console.log('✅ Order created successfully:', {
          orderId: createdOrder._id,
          orderNumber: createdOrder.orderNumber,
          total: createdOrder.total,
          status: createdOrder.status
        });

        // Only confirm payment for new cards (not saved cards)
        if (!useSavedCard && createdOrder._id && paymentDataRef.current.paymentIntentId) {
          try {
            console.log('🔄 Confirming payment for new card...');
            const confirmResult = await dispatch(confirmPayment({
              orderId: createdOrder._id,
              paymentIntentId: paymentDataRef.current.paymentIntentId
            })).unwrap();
            
            console.log('✅ Payment confirmed:', confirmResult);
          } catch (confirmError) {
            console.error('⚠️ Payment confirmation error (non-critical):', confirmError);
            // Don't throw here - payment was already processed when creating the order
            // This is just an additional verification step
          }
        }

        // Clear cart after successful order
        await dispatch(clearCart()).unwrap();
        console.log('✅ Cart cleared successfully');

        // Clear payment intent from Redux
        dispatch(clearPaymentIntent());
        
        // Clear local payment data
        paymentDataRef.current = null;

        // Show success alert with options
        Alert.alert(
          'Order Placed Successfully!',
          `Your order #${createdOrder.orderNumber || 'N/A'} has been placed successfully.\n\nTotal: $${(createdOrder.total || totals.total).toFixed(2)}`,
          [
            {
              text: 'View Orders',
              onPress: () => {
                navigation.navigate('Profile', { screen: 'Orders' });
              }
            },
            {
              text: 'Continue Shopping',
              onPress: () => {
                navigation.navigate('Home');
              },
              style: 'default'
            }
          ],
          { cancelable: false }
        );

      } else {
        // Order creation failed
        const errorMsg = orderResult?.message || orderResult?.error || 'Order creation failed';
        throw new Error(errorMsg);
      }
    }
  } catch (error) {
    console.error('❌ Order placement error:', error);
    
    // Check if it's a network error
    if (error.message === 'Network Error' || error.code === 'ECONNABORTED') {
      Alert.alert(
        'Network Error',
        'Unable to connect to server. Please check your internet connection and try again.'
      );
    } else {
      Alert.alert(
        'Order Failed',
        error.message || 'Failed to place order. Please try again.'
      );
    }
  } finally {
    setIsProcessingPayment(false);
  }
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

  // Render step indicator header - Mobile friendly
  const renderStepIndicator = () => {
    const steps = [
      { number: 1, title: 'Shipping', icon: 'location-outline' },
      { number: 2, title: 'Payment', icon: 'card-outline' },
      { number: 3, title: 'Review', icon: 'document-text-outline' }
    ];

    return (
      <View style={styles.progressWrapper}>
        {/* Desktop/Tablet: Full progress bar */}
        <View style={styles.progressContainerDesktop}>
          {steps.map((stepItem, index) => (
            <React.Fragment key={stepItem.number}>
              <TouchableOpacity
                style={styles.progressStep}
                onPress={() => stepItem.number < step && setStep(stepItem.number)}
                disabled={stepItem.number >= step}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.progressCircle,
                  stepItem.number <= step && styles.progressCircleActive,
                ]}>
                  {stepItem.number < step ? (
                    <Icon name="checkmark" size={16} color={colors.white} />
                  ) : (
                    <Text style={[
                      styles.progressText,
                      stepItem.number <= step && styles.progressTextActive,
                    ]}>{stepItem.number}</Text>
                  )}
                </View>
                <Text style={[
                  styles.progressLabel,
                  stepItem.number === step && styles.progressLabelActive
                ]}>
                  {stepItem.title}
                </Text>
              </TouchableOpacity>
              {index < steps.length - 1 && (
                <View style={[
                  styles.progressLine,
                  index + 1 < step && styles.progressLineActive,
                ]} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Mobile: Compact step selector */}
        <View style={styles.progressContainerMobile}>
          <TouchableOpacity
            style={styles.mobileStepSelector}
            onPress={() => setShowMobileSteps(!showMobileSteps)}
            activeOpacity={0.8}
          >
            <View style={styles.mobileStepInfo}>
              <View style={[
                styles.mobileStepCircle,
                styles.progressCircleActive
              ]}>
                <Text style={styles.mobileStepNumber}>{step}</Text>
              </View>
              <Text style={styles.mobileStepTitle}>
                {steps[step - 1].title}
              </Text>
              <Icon 
                name={showMobileSteps ? "chevron-up" : "chevron-down"} 
                size={20} 
                color={colors.textSecondary} 
              />
            </View>
          </TouchableOpacity>

          {showMobileSteps && (
            <View style={styles.mobileStepsDropdown}>
              {steps.map((stepItem) => (
                <TouchableOpacity
                  key={stepItem.number}
                  style={[
                    styles.mobileStepItem,
                    stepItem.number === step && styles.mobileStepItemActive,
                    stepItem.number < step && styles.mobileStepItemCompleted
                  ]}
                  onPress={() => {
                    if (stepItem.number < step) {
                      setStep(stepItem.number);
                      setShowMobileSteps(false);
                    }
                  }}
                  disabled={stepItem.number >= step}
                >
                  <View style={styles.mobileStepItemLeft}>
                    {stepItem.number < step ? (
                      <Icon name="checkmark-circle" size={22} color={colors.success} />
                    ) : (
                      <Icon 
                        name={stepItem.icon} 
                        size={22} 
                        color={stepItem.number === step ? colors.primary : colors.gray400} 
                      />
                    )}
                    <Text style={[
                      styles.mobileStepItemTitle,
                      stepItem.number === step && styles.mobileStepItemTitleActive
                    ]}>
                      {stepItem.title}
                    </Text>
                  </View>
                  {stepItem.number === step && (
                    <Icon name="chevron-forward" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
    );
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

      <View style={styles.paymentToggleContainer}>
        <TouchableOpacity
          style={[
            styles.paymentToggleButton,
            useSavedCard && styles.paymentToggleActive,
          ]}
          onPress={() => setUseSavedCard(true)}
        >
          <Text style={[
            styles.paymentToggleText,
            useSavedCard && styles.paymentToggleTextActive,
          ]}>Use Saved Card</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentToggleButton,
            !useSavedCard && styles.paymentToggleActive,
          ]}
          onPress={() => setUseSavedCard(false)}
        >
          <Text style={[
            styles.paymentToggleText,
            !useSavedCard && styles.paymentToggleTextActive,
          ]}>Use New Card</Text>
        </TouchableOpacity>
      </View>

      {useSavedCard ? (
        <>
          {paymentCards.length > 0 ? (
            <>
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
                onPress={navigateToPaymentMethods}
              >
                <Icon name="add-circle-outline" size={20} color={colors.primary} />
                <Text style={styles.addButtonText}>Manage Payment Methods</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.noCardContainer}>
              <Icon name="card-outline" size={60} color={colors.gray400} />
              <Text style={styles.noCardText}>No saved payment cards</Text>
              <Text style={styles.noCardSubtext}>
                Add a payment card to checkout quickly next time
              </Text>
              <TouchableOpacity
                style={styles.addCardButton}
                onPress={navigateToPaymentMethods}
              >
                <Text style={styles.addCardButtonText}>Add Payment Card</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      ) : (
        <View style={styles.newCardContainer}>
          <Icon name="lock-closed-outline" size={40} color={colors.primary} />
          <Text style={styles.newCardTitle}>Pay with New Card</Text>
          <Text style={styles.newCardSubtext}>
            You'll be redirected to Stripe's secure payment page to enter your card details
          </Text>
          <View style={styles.stripeBadge}>
            <Icon name="shield-checkmark-outline" size={16} color={colors.success} />
            <Text style={styles.stripeBadgeText}>Secured by Stripe</Text>
          </View>
        </View>
      )}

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

  const renderStep3 = () => {
    const getProductImage = (item) => {
      if (item.product?.colors?.availableColors) {
        const selectedColorData = item.product.colors.availableColors.find(
          color => color.value === item.selectedColor || color.name === item.selectedColor
        );

        if (selectedColorData?.images && selectedColorData.images.length > 0) {
          const primaryImage = selectedColorData.images.find(img => img.isPrimary);
          return primaryImage?.url || selectedColorData.images[0]?.url;
        }
      }

      if (item.product?.image) {
        return item.product.image;
      }

      return null;
    };

    const getColorDisplay = (item) => {
      if (item.product?.colors?.availableColors) {
        const selectedColorData = item.product.colors.availableColors.find(
          color => color.value === item.selectedColor || color.name === item.selectedColor
        );
        return selectedColorData?.name || item.selectedColor;
      }
      return item.selectedColor;
    };

    const getColorHex = (item) => {
      if (item.product?.colors?.availableColors) {
        const selectedColorData = item.product.colors.availableColors.find(
          color => color.value === item.selectedColor || color.name === item.selectedColor
        );
        return selectedColorData?.hexCode || '#000000';
      }
      return '#000000';
    };

    return (
      <View>
        <Text style={styles.sectionTitle}>Review Order</Text>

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
          {selectedAddress?.apt && <Text style={styles.reviewText}>{selectedAddress.apt}</Text>}
          <Text style={styles.reviewText}>
            {selectedAddress?.city}, {selectedAddress?.state} {selectedAddress?.zipCode}
          </Text>
          <Text style={styles.reviewText}>{selectedAddress?.country}</Text>
          <Text style={styles.reviewText}>{selectedAddress?.phone || user?.phone}</Text>
        </View>

        <View style={styles.reviewSection}>
          <View style={styles.reviewHeader}>
            <Text style={styles.reviewLabel}>Payment Method</Text>
            <TouchableOpacity onPress={() => setStep(2)}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          {useSavedCard && selectedPaymentCard ? (
            <View style={styles.reviewPayment}>
              <Icon name={getCardIcon(selectedPaymentCard?.cardType)} size={20} color={colors.primary} />
              <Text style={styles.reviewPaymentText}>
                {selectedPaymentCard?.cardholderName} •••• {selectedPaymentCard?.lastFourDigits}
              </Text>
              <View style={styles.savedCardBadge}>
                <Text style={styles.savedCardBadgeText}>Will be charged automatically</Text>
              </View>
            </View>
          ) : (
            <View style={styles.reviewPayment}>
              <Icon name="lock-closed-outline" size={20} color={colors.primary} />
              <Text style={styles.reviewPaymentText}>New Card (via Stripe)</Text>
            </View>
          )}
        </View>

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
          <Text style={styles.reviewText}>
            {shippingMethods.find(m => m.id === shippingMethod)?.days}
          </Text>
        </View>

        <View style={styles.reviewSection}>
          <Text style={styles.reviewLabel}>Order Items</Text>
          {cartItems.map((item, index) => {
            const productImage = getProductImage(item);
            const colorDisplay = getColorDisplay(item);
            const colorHex = getColorHex(item);
            const productName = item.product?.name || item.name || 'Product';

            return (
              <View key={index} style={styles.reviewItemCard}>
                {productImage ? (
                  <Image
                    source={{ uri: productImage }}
                    style={styles.reviewItemImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.reviewItemImage, styles.reviewItemImagePlaceholder]}>
                    <Icon name="image-outline" size={30} color={colors.gray400} />
                  </View>
                )}

                <View style={styles.reviewItemInfo}>
                  <Text style={styles.reviewItemName} numberOfLines={2}>
                    {productName}
                  </Text>

                  <View style={styles.reviewItemAttributes}>
                    {colorDisplay && (
                      <View style={styles.reviewItemAttribute}>
                        <View style={[styles.colorDot, { backgroundColor: colorHex }]} />
                        <Text style={styles.reviewItemMeta}>{colorDisplay}</Text>
                      </View>
                    )}

                    {item.selectedSize && (
                      <View style={styles.reviewItemAttribute}>
                        <Icon name="resize-outline" size={12} color={colors.gray500} />
                        <Text style={styles.reviewItemMeta}>{item.selectedSize}</Text>
                      </View>
                    )}

                    <View style={styles.reviewItemAttribute}>
                      <Icon name="cube-outline" size={12} color={colors.gray500} />
                      <Text style={styles.reviewItemMeta}>Qty: {item.quantity}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.reviewItemPriceContainer}>
                  <Text style={styles.reviewItemPrice}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </Text>
                  {item.quantity > 1 && (
                    <Text style={styles.reviewItemUnitPrice}>
                      ${item.price.toFixed(2)} each
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.reviewSection}>
          <Text style={styles.reviewLabel}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>${totals.subtotal.toFixed(2)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.summaryValue}>
              {totals.shipping === 0 ? 'Free' : `$${totals.shipping.toFixed(2)}`}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax</Text>
            <Text style={styles.summaryValue}>${totals.tax.toFixed(2)}</Text>
          </View>

        </View>

        {orderNotes.trim() !== '' && (
          <View style={styles.reviewSection}>
            <Text style={styles.reviewLabel}>Order Notes</Text>
            <Text style={styles.orderNotesText}>{orderNotes}</Text>
          </View>
        )}
      </View>
    );
  };

  if (cartLoading || profileLoading) {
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
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.shopButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {renderStepIndicator()}

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom || 16 }]}>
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
              (step === 3 && (!paymentDataRef.current || isProcessingPayment)) && styles.disabledButton
            ]}
            onPress={step === 3 ? handlePlaceOrder : () => setStep(step + 1)}
            disabled={step === 3 && (!paymentDataRef.current || isProcessingPayment)}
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
    </View>
  );
};

export default CheckoutScreen;