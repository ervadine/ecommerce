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
import { colors } from '../constants/colors';
import { useUserProfile } from '../hooks/useUserProfile';

const AddPaymentMethodScreen = ({ navigation }) => {
  const { addPaymentCard, isLoading: globalLoading } = useUserProfile();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentType, setPaymentType] = useState('card');
  
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    isDefault: false,
  });

  const [errors, setErrors] = useState({});

  const detectCardType = (cardNumber) => {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (/^4/.test(cleaned)) return 'Visa';
    if (/^5[1-5]/.test(cleaned)) return 'MasterCard';
    if (/^3[47]/.test(cleaned)) return 'American Express';
    if (/^6(?:011|5)/.test(cleaned)) return 'Discover';
    return 'Other';
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.cardNumber.trim()) {
      newErrors.cardNumber = 'Card number is required';
    } else if (!/^\d{16}$/.test(formData.cardNumber.replace(/\s/g, ''))) {
      newErrors.cardNumber = 'Invalid card number';
    }

    if (!formData.cardholderName.trim()) {
      newErrors.cardholderName = 'Cardholder name is required';
    }

    if (!formData.expiryMonth.trim()) {
      newErrors.expiryMonth = 'Required';
    } else if (!/^\d{2}$/.test(formData.expiryMonth) || parseInt(formData.expiryMonth) < 1 || parseInt(formData.expiryMonth) > 12) {
      newErrors.expiryMonth = 'Invalid month';
    }

    if (!formData.expiryYear.trim()) {
      newErrors.expiryYear = 'Required';
    } else if (!/^\d{2}$/.test(formData.expiryYear)) {
      newErrors.expiryYear = 'Invalid year';
    }

    if (!formData.cvv.trim()) {
      newErrors.cvv = 'CVV is required';
    } else if (!/^\d{3,4}$/.test(formData.cvv)) {
      newErrors.cvv = 'Invalid CVV';
    }

    // Check if card is expired
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    const expMonth = parseInt(formData.expiryMonth);
    const expYear = parseInt(formData.expiryYear);

    if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
      newErrors.expiryMonth = 'Card has expired';
      newErrors.expiryYear = 'Card has expired';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSave = async () => {
  if (!validateForm()) return;

  setIsLoading(true);
  
  try {
    const cleanedCardNumber = formData.cardNumber.replace(/\s/g, '');
    const cardType = detectCardType(cleanedCardNumber);
    const lastFourDigits = cleanedCardNumber.slice(-4);
    const fullYear = 2000 + parseInt(formData.expiryYear);
    
    const cardData = {
      cardNumber: cleanedCardNumber,  // Send full card number
      cardholderName: formData.cardholderName,
      lastFourDigits: lastFourDigits,
      expiryMonth: parseInt(formData.expiryMonth),
      expiryYear: fullYear,
      cardType: cardType,
      isDefault: formData.isDefault,
      paymentToken: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    await addPaymentCard(cardData);
    Alert.alert('Success', 'Payment method added successfully');
    navigation.goBack();
  } catch (error) {
    console.error('Add payment card error:', error);
    Alert.alert('Error', error?.message || 'Failed to add payment method');
  } finally {
    setIsLoading(false);
  }
};

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\s/g, '');
    const matches = cleaned.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0; i < match.length; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return text;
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
            {/* Card Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Card Number <Text style={styles.required}>*</Text></Text>
              <View style={[styles.inputContainer, errors.cardNumber && styles.inputError]}>
                <Icon name="card-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="1234 5678 9012 3456"
                  value={formData.cardNumber}
                  onChangeText={(text) => setFormData({ ...formData, cardNumber: formatCardNumber(text) })}
                  keyboardType="numeric"
                  maxLength={19}
                />
              </View>
              {errors.cardNumber && <Text style={styles.errorText}>{errors.cardNumber}</Text>}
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

            {/* Expiry and CVV */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Expiry Date <Text style={styles.required}>*</Text></Text>
                <View style={styles.expiryRow}>
                  <View style={[styles.expiryInput, errors.expiryMonth && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      placeholder="MM"
                      value={formData.expiryMonth}
                      onChangeText={(text) => setFormData({ ...formData, expiryMonth: text.replace(/[^0-9]/g, '') })}
                      keyboardType="numeric"
                      maxLength={2}
                    />
                  </View>
                  <Text style={styles.expirySeparator}>/</Text>
                  <View style={[styles.expiryInput, errors.expiryYear && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      placeholder="YY"
                      value={formData.expiryYear}
                      onChangeText={(text) => setFormData({ ...formData, expiryYear: text.replace(/[^0-9]/g, '') })}
                      keyboardType="numeric"
                      maxLength={2}
                    />
                  </View>
                </View>
                {(errors.expiryMonth || errors.expiryYear) && (
                  <Text style={styles.errorText}>
                    {errors.expiryMonth || errors.expiryYear}
                  </Text>
                )}
              </View>

              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>CVV <Text style={styles.required}>*</Text></Text>
                <View style={[styles.inputContainer, errors.cvv && styles.inputError]}>
                  <Icon name="lock-closed-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="123"
                    value={formData.cvv}
                    onChangeText={(text) => setFormData({ ...formData, cvv: text.replace(/[^0-9]/g, '') })}
                    keyboardType="numeric"
                    maxLength={4}
                    secureTextEntry
                  />
                </View>
                {errors.cvv && <Text style={styles.errorText}>{errors.cvv}</Text>}
              </View>
            </View>
          </>
        ) : (
          // PayPal Login Form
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
  expiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expiryInput: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  expirySeparator: {
    marginHorizontal: 8,
    fontSize: 18,
    color: colors.textSecondary,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 16,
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