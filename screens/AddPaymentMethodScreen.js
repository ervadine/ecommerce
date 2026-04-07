import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import { colors } from '../constants/colors';
import { useUserProfile } from '../hooks/useUserProfile';

const AddPaymentMethodScreen = ({ navigation }) => {
  const { addPaymentCard, isLoading: globalLoading } = useUserProfile();
  const { createPaymentMethod } = useStripe();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentType, setPaymentType] = useState('card');
  const [showBillingAddress, setShowBillingAddress] = useState(false);
  const [cardDetails, setCardDetails] = useState(null);
  
  const [formData, setFormData] = useState({
    cardholderName: '',
    isDefault: false,
  });

  const [billingAddress, setBillingAddress] = useState({
    street: '',
    apt: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
  });

  const [errors, setErrors] = useState({});
  const [billingErrors, setBillingErrors] = useState({});

  const validateBillingAddress = () => {
    const newErrors = {};
    
    if (showBillingAddress) {
      if (!billingAddress.street.trim()) {
        newErrors.street = 'Street address is required';
      }
      if (!billingAddress.city.trim()) {
        newErrors.city = 'City is required';
      }
      if (!billingAddress.state.trim()) {
        newErrors.state = 'State is required';
      }
      if (!billingAddress.zipCode.trim()) {
        newErrors.zipCode = 'Zip code is required';
      } else if (!/^\d{5}(-\d{4})?$/.test(billingAddress.zipCode)) {
        newErrors.zipCode = 'Invalid zip code format';
      }
      if (!billingAddress.country.trim()) {
        newErrors.country = 'Country is required';
      }
    }
    
    setBillingErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateForm = () => {
    const newErrors = {};

    if (!cardDetails?.complete) {
      newErrors.card = 'Please enter complete card details';
    }

    if (!formData.cardholderName.trim()) {
      newErrors.cardholderName = 'Cardholder name is required';
    }

    setErrors(newErrors);
    
    const isCardValid = Object.keys(newErrors).length === 0;
    const isAddressValid = validateBillingAddress();
    
    return isCardValid && isAddressValid;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      console.log('🔄 Creating Stripe PaymentMethod...');
      console.log('Card brand:', cardDetails?.brand);
      console.log('Card last4:', cardDetails?.last4);
      
      // Create PaymentMethod using Stripe's secure UI component
      const { paymentMethod, error } = await createPaymentMethod({
        paymentMethodType: 'Card',
        paymentMethodData: {
          billingDetails: {
            name: formData.cardholderName,
            address: showBillingAddress ? {
              line1: billingAddress.street,
              line2: billingAddress.apt || '',
              city: billingAddress.city,
              state: billingAddress.state,
              postalCode: billingAddress.zipCode,
              country: billingAddress.country,
            } : undefined,
          },
        },
      });

      if (error) {
        console.error('❌ PaymentMethod creation error:', error);
        
        if (error.code === 'Failed') {
          Alert.alert(
            'Error', 
            'Please check that all card details are entered correctly.\n\n' +
            'Make sure you have entered a valid card number, expiry date, and CVV.'
          );
        } else if (error.message) {
          Alert.alert('Error', error.message);
        } else {
          Alert.alert('Error', 'Failed to process card. Please try again.');
        }
        setIsLoading(false);
        return;
      }

      console.log('✅ PaymentMethod created successfully:', {
        id: paymentMethod.id,
        last4: paymentMethod.card?.last4,
        brand: paymentMethod.card?.brand,
      });

      // Get expiry from paymentMethod
      const expMonth = paymentMethod.card?.expMonth || 0;
      const expYear = paymentMethod.card?.expYear || 0;

      // Send PaymentMethod ID to your backend
      const cardData = {
        stripePaymentMethodId: paymentMethod.id,
        cardholderName: formData.cardholderName,
        expiryMonth: expMonth,
        expiryYear: expYear,
        isDefault: formData.isDefault,
        cardType: paymentMethod.card?.brand || cardDetails?.brand || 'Unknown',
        billingAddress: showBillingAddress ? billingAddress : undefined,
      };

      console.log('📤 Sending to backend:', {
        stripePaymentMethodId: cardData.stripePaymentMethodId,
        cardholderName: cardData.cardholderName,
        isDefault: cardData.isDefault,
      });

      await addPaymentCard(cardData);
      
      Alert.alert('Success', 'Payment method added successfully');
      navigation.goBack();
    } catch (error) {
      console.error('❌ Add payment card error:', error);
      Alert.alert('Error', error?.message || 'Failed to add payment method');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.form}>
        {/* Payment Type Selector */}
        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[
              styles.typeOption,
              paymentType === 'card' && styles.typeOptionSelected,
            ]}
            onPress={() => setPaymentType('card')}
          >
            <Icon 
              name="card-outline" 
              size={24} 
              color={paymentType === 'card' ? colors.primary : colors.textSecondary} 
            />
            <Text style={[
              styles.typeText,
              paymentType === 'card' && styles.typeTextSelected,
            ]}>
              Credit/Debit Card
            </Text>
          </TouchableOpacity>
        </View>

        {paymentType === 'card' ? (
          <>
            {/* Stripe Card Field */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Card Details <Text style={styles.required}>*</Text></Text>
              <View style={[styles.cardFieldContainer, errors.card && styles.inputError]}>
                <CardField
                  postalCodeEnabled={false}
                  placeholders={{
                    number: '4242 4242 4242 4242',
                    expiration: 'MM/YY',
                    cvc: 'CVC',
                  }}
                  cardStyle={{
                    backgroundColor: colors.white,
                    textColor: colors.textPrimary,
                    placeholderColor: colors.gray400,
                    borderColor: colors.gray200,
                    borderWidth: 1,
                    borderRadius: 12,
                  }}
                  style={{
                    width: '100%',
                    height: 50,
                  }}
                  onCardChange={(cardDetails) => {
                    console.log('Card details changed:', {
                      complete: cardDetails.complete,
                      brand: cardDetails.brand,
                      last4: cardDetails.last4,
                    });
                    setCardDetails(cardDetails);
                    if (errors.card) {
                      setErrors({ ...errors, card: null });
                    }
                  }}
                  onFocus={(focusedField) => {
                    console.log('Focus field:', focusedField);
                  }}
                />
              </View>
              {errors.card && <Text style={styles.errorText}>{errors.card}</Text>}
            </View>

            {/* Cardholder Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Cardholder Name <Text style={styles.required}>*</Text></Text>
              <View style={[styles.inputContainer, errors.cardholderName && styles.inputError]}>
                <Icon name="person-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Name on card"
                  value={formData.cardholderName}
                  onChangeText={(text) => setFormData({ ...formData, cardholderName: text })}
                  autoCapitalize="words"
                />
              </View>
              {errors.cardholderName && <Text style={styles.errorText}>{errors.cardholderName}</Text>}
            </View>

            {/* Billing Address Toggle */}
            <TouchableOpacity 
              style={styles.billingToggle}
              onPress={() => setShowBillingAddress(!showBillingAddress)}
            >
              <Icon 
                name={showBillingAddress ? "chevron-up" : "chevron-down"} 
                size={20} 
                color={colors.primary} 
              />
              <Text style={styles.billingToggleText}>
                {showBillingAddress ? "Hide Billing Address" : "Add Billing Address (Optional)"}
              </Text>
            </TouchableOpacity>

            {/* Billing Address Fields */}
            {showBillingAddress && (
              <View style={styles.billingSection}>
                <Text style={styles.billingTitle}>Billing Address</Text>
                
                {/* Street Address */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Street Address <Text style={styles.required}>*</Text></Text>
                  <View style={[styles.inputContainer, billingErrors.street && styles.inputError]}>
                    <Icon name="home-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="123 Main St"
                      value={billingAddress.street}
                      onChangeText={(text) => setBillingAddress({ ...billingAddress, street: text })}
                    />
                  </View>
                  {billingErrors.street && <Text style={styles.errorText}>{billingErrors.street}</Text>}
                </View>

                {/* Apartment/Suite (Optional) */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Apartment/Suite (Optional)</Text>
                  <View style={styles.inputContainer}>
                    <Icon name="business-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Apt 4B, Suite 100"
                      value={billingAddress.apt}
                      onChangeText={(text) => setBillingAddress({ ...billingAddress, apt: text })}
                    />
                  </View>
                </View>

                {/* City */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>City <Text style={styles.required}>*</Text></Text>
                  <View style={[styles.inputContainer, billingErrors.city && styles.inputError]}>
                    <Icon name="location-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="New York"
                      value={billingAddress.city}
                      onChangeText={(text) => setBillingAddress({ ...billingAddress, city: text })}
                    />
                  </View>
                  {billingErrors.city && <Text style={styles.errorText}>{billingErrors.city}</Text>}
                </View>

                {/* State and Zip Code Row */}
                <View style={styles.row}>
                  <View style={[styles.inputGroup, styles.halfWidth]}>
                    <Text style={styles.label}>State <Text style={styles.required}>*</Text></Text>
                    <View style={[styles.inputContainer, billingErrors.state && styles.inputError]}>
                      <Icon name="flag-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="NY"
                        value={billingAddress.state}
                        onChangeText={(text) => setBillingAddress({ ...billingAddress, state: text.toUpperCase() })}
                        maxLength={2}
                        autoCapitalize="characters"
                      />
                    </View>
                    {billingErrors.state && <Text style={styles.errorText}>{billingErrors.state}</Text>}
                  </View>

                  <View style={[styles.inputGroup, styles.halfWidth]}>
                    <Text style={styles.label}>Zip Code <Text style={styles.required}>*</Text></Text>
                    <View style={[styles.inputContainer, billingErrors.zipCode && styles.inputError]}>
                      <Icon name="mail-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="10001"
                        value={billingAddress.zipCode}
                        onChangeText={(text) => setBillingAddress({ ...billingAddress, zipCode: text.replace(/[^0-9-]/g, '') })}
                        keyboardType="numeric"
                        maxLength={10}
                      />
                    </View>
                    {billingErrors.zipCode && <Text style={styles.errorText}>{billingErrors.zipCode}</Text>}
                  </View>
                </View>

                {/* Country */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Country <Text style={styles.required}>*</Text></Text>
                  <View style={[styles.inputContainer, billingErrors.country && styles.inputError]}>
                    <Icon name="globe-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="United States"
                      value={billingAddress.country}
                      onChangeText={(text) => setBillingAddress({ ...billingAddress, country: text })}
                    />
                  </View>
                  {billingErrors.country && <Text style={styles.errorText}>{billingErrors.country}</Text>}
                </View>
              </View>
            )}

            {/* Set as Default */}
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Set as default payment method</Text>
              <Switch
                value={formData.isDefault}
                onValueChange={(value) => setFormData({ ...formData, isDefault: value })}
                trackColor={{ false: colors.gray300, true: colors.primary }}
                thumbColor={colors.white}
              />
            </View>
          </>
        ) : (
          // PayPal Form (can be implemented later)
          <View style={styles.paypalContainer}>
            <Icon name="logo-paypal" size={64} color="#0070BA" />
            <Text style={styles.paypalText}>
              You'll be redirected to PayPal to complete the setup
            </Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>PayPal Email</Text>
              <View style={styles.inputContainer}>
                <Icon name="mail-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="your-email@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
          </View>
        )}

        {/* Security Note */}
        <View style={styles.securityNote}>
          <Icon name="lock-closed" size={16} color={colors.success} />
          <Text style={styles.securityText}>
            Your payment information is encrypted and secure
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, (isLoading || globalLoading) && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isLoading || globalLoading}
        >
          {isLoading || globalLoading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.saveButtonText}>
              Add Payment Method
            </Text>
          )}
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
  form: {
    padding: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: colors.gray100,
    borderRadius: 12,
    padding: 4,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  typeOptionSelected: {
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  typeText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.textSecondary,
  },
  typeTextSelected: {
    color: colors.primary,
    fontWeight: '500',
  },
  inputGroup: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  required: {
    color: colors.error,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  cardFieldContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray200,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  inputError: {
    borderColor: colors.error,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.textPrimary,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 16,
  },
  billingToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 8,
  },
  billingToggleText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  billingSection: {
    backgroundColor: colors.gray100,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  billingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  paypalContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  paypalText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginVertical: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  switchLabel: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  securityText: {
    marginLeft: 8,
    fontSize: 12,
    color: colors.success,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddPaymentMethodScreen;