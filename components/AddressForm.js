// AddressForm.js - Updated without Full Name input
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from 'react-native';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';

const AddressForm = ({ 
  visible,
  address = null, 
  contact = null,
  onSubmit, 
  onCancel, 
  isEditing = false,
}) => {
  const [formData, setFormData] = useState({
    street: '',
    apt: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'USA',
    phone: '',
    isDefault: false,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Google Maps API Key - Replace with your actual API key
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY|| 'AIzaSyBmiDn7wr-zD-7EFUx5WqAKUFgKdaUkols'

  const stateCodeToName = {
    'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas',
    'CA': 'California', 'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware',
    'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho',
    'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas',
    'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
    'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi',
    'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
    'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
    'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma',
    'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
    'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah',
    'VT': 'Vermont', 'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia',
    'WI': 'Wisconsin', 'WY': 'Wyoming'
  };

  // Reset form when modal opens or editing address changes
  useEffect(() => {
    if (visible) {
      setFormData({
        street: address?.street || address?.addressLine1 || '',
        apt: address?.apt || address?.addressLine2 || '',
        city: address?.city || '',
        state: address?.state || '',
        zipCode: address?.zipCode || address?.postalCode || '',
        country: address?.country || 'USA',
        phone: address?.phone || contact?.phone || '',
        isDefault: address?.isDefault || false,
      });
      setErrors({});
      setIsSubmitting(false);
    }
  }, [visible, address, contact]);

  const handlePlaceSelect = (data, details = null) => {
    setIsGoogleLoading(true);
    console.log('Place selected:', data, details);

    if (details && details.address_components) {
      let streetNumber = '';
      let streetName = '';
      let apartment = '';
      let city = '';
      let state = '';
      let zipCode = '';
      let country = 'USA';

      // Parse address components
      details.address_components.forEach(component => {
        const types = component.types;

        if (types.includes('street_number')) {
          streetNumber = component.long_name;
        } else if (types.includes('route')) {
          streetName = component.long_name;
        } else if (types.includes('subpremise')) {
          apartment = component.long_name;
        } else if (types.includes('locality')) {
          city = component.long_name;
        } else if (types.includes('administrative_area_level_1')) {
          state = stateCodeToName[component.short_name] || component.long_name;
        } else if (types.includes('postal_code')) {
          zipCode = component.long_name;
        } else if (types.includes('country')) {
          country = component.long_name;
        }
      });

      // Try to extract apartment from formatted address if not found
      if (!apartment && details.formatted_address) {
        const aptMatch = details.formatted_address.match(/(?:#|Unit|Apt|Suite|Ste)\.?\s*([A-Za-z0-9\-]+)/i);
        if (aptMatch) {
          apartment = aptMatch[1];
        }
      }

      const street = streetNumber && streetName ? `${streetNumber} ${streetName}` : streetName;

      // Update form data with autocomplete values
      setFormData(prev => ({
        ...prev,
        street: street || prev.street,
        apt: apartment || prev.apt,
        city: city || prev.city,
        state: state || prev.state,
        zipCode: zipCode || prev.zipCode,
        country: country || prev.country
      }));
    }

    setIsGoogleLoading(false);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Removed fullName validation

    if (!formData.street?.trim()) {
      newErrors.street = 'Street address is required';
    }

    if (!formData.city?.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state) {
      newErrors.state = 'State is required';
    }

    if (!formData.zipCode?.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    } else if (!/^\d{5}(-\d{4})?$/.test(formData.zipCode)) {
      newErrors.zipCode = 'Please enter a valid ZIP code';
    }

    if (!formData.phone?.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\d\s\-+()]{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Remove fullName from submission data
      const submissionData = {
        street: formData.street,
        apt: formData.apt,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country,
        phone: formData.phone,
        isDefault: formData.isDefault,
      };
      
      await onSubmit(submissionData);
      onCancel(); // Close form after successful submission
    } catch (error) {
      console.error('Error submitting address:', error);
      setErrors({ submit: 'Failed to save address. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render form fields as an array for FlatList
  const formFields = [
    { id: 'googlePlaces', component: 'googlePlaces' },
    { id: 'street', component: 'street' },
    { id: 'apt', component: 'apt' },
    { id: 'cityState', component: 'cityState' },
    { id: 'zipCountry', component: 'zipCountry' },
    { id: 'phone', component: 'phone' },
    { id: 'switch', component: 'switch' },
    { id: 'buttons', component: 'buttons' },
  ];

  const renderFormField = ({ item }) => {
    switch (item.component) {
      case 'googlePlaces':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Search Address *</Text>
            <GooglePlacesAutocomplete
              placeholder="Search for your address"
              onPress={handlePlaceSelect}
              query={{
                key: apiKey,
                language: 'en',
                types: 'address',
                components: 'country:us',
              }}
              fetchDetails={true}
              enablePoweredByContainer={false}
              styles={{
                textInputContainer: {
                  backgroundColor: colors.white,
                  borderWidth: 1,
                  borderColor: errors.street ? colors.error : colors.gray300,
                  borderRadius: 8,
                  marginBottom: 8,
                },
                textInput: {
                  height: 48,
                  fontSize: 16,
                  paddingHorizontal: 12,
                  color: colors.textPrimary,
                },
                listView: {
                  backgroundColor: colors.white,
                  borderRadius: 8,
                  elevation: 3,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  maxHeight: 200,
                  position: 'absolute',
                  top: 50,
                  zIndex: 1000,
                },
                row: {
                  padding: 12,
                },
                description: {
                  color: colors.textPrimary,
                },
              }}
              textInputProps={{
                placeholderTextColor: colors.gray400,
              }}
            />
            {isGoogleLoading && (
              <ActivityIndicator size="small" color={colors.primary} style={styles.googleLoader} />
            )}
          </View>
        );
      
      case 'street':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Street Address *</Text>
            <TextInput
              style={[styles.input, errors.street && styles.inputError]}
              value={formData.street}
              onChangeText={(value) => handleChange('street', value)}
              placeholder="Street address"
              placeholderTextColor={colors.gray400}
            />
            {errors.street && (
              <Text style={styles.errorText}>{errors.street}</Text>
            )}
          </View>
        );
      
      case 'apt':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Apartment/Suite (Optional)</Text>
            <TextInput
              style={styles.input}
              value={formData.apt}
              onChangeText={(value) => handleChange('apt', value)}
              placeholder="Apt, suite, unit, etc."
              placeholderTextColor={colors.gray400}
            />
          </View>
        );
      
      case 'cityState':
        return (
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>City *</Text>
              <TextInput
                style={[styles.input, errors.city && styles.inputError]}
                value={formData.city}
                onChangeText={(value) => handleChange('city', value)}
                placeholder="City"
                placeholderTextColor={colors.gray400}
              />
              {errors.city && (
                <Text style={styles.errorText}>{errors.city}</Text>
              )}
            </View>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>State *</Text>
              <TextInput
                style={[styles.input, errors.state && styles.inputError]}
                value={formData.state}
                onChangeText={(value) => handleChange('state', value)}
                placeholder="Select state"
                placeholderTextColor={colors.gray400}
              />
              {errors.state && (
                <Text style={styles.errorText}>{errors.state}</Text>
              )}
            </View>
          </View>
        );
      
      case 'zipCountry':
        return (
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>ZIP Code *</Text>
              <TextInput
                style={[styles.input, errors.zipCode && styles.inputError]}
                value={formData.zipCode}
                onChangeText={(value) => handleChange('zipCode', value)}
                placeholder="ZIP code"
                keyboardType="numeric"
                placeholderTextColor={colors.gray400}
              />
              {errors.zipCode && (
                <Text style={styles.errorText}>{errors.zipCode}</Text>
              )}
            </View>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Country *</Text>
              <TextInput
                style={[styles.input, errors.country && styles.inputError]}
                value={formData.country}
                onChangeText={(value) => handleChange('country', value)}
                placeholder="Country"
                placeholderTextColor={colors.gray400}
              />
              {errors.country && (
                <Text style={styles.errorText}>{errors.country}</Text>
              )}
            </View>
          </View>
        );
      
      case 'phone':
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number *</Text>
            <TextInput
              style={[styles.input, errors.phone && styles.inputError]}
              value={formData.phone}
              onChangeText={(value) => handleChange('phone', value)}
              placeholder="Phone number"
              keyboardType="phone-pad"
              placeholderTextColor={colors.gray400}
            />
            {errors.phone && (
              <Text style={styles.errorText}>{errors.phone}</Text>
            )}
          </View>
        );
      
      case 'switch':
        return (
          <View style={styles.switchContainer}>
            <Text style={styles.label}>Set as default address</Text>
            <Switch
              value={formData.isDefault}
              onValueChange={(value) => handleChange('isDefault', value)}
              trackColor={{ false: colors.gray300, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        );
      
      case 'buttons':
        return (
          <>
            {errors.submit && (
              <Text style={[styles.errorText, styles.submitError]}>{errors.submit}</Text>
            )}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onCancel}
                disabled={isSubmitting}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.submitButton]}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {isEditing ? 'Update Address' : 'Save Address'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        );
      
      default:
        return null;
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {isEditing ? 'Edit Address' : 'Add New Address'}
            </Text>
            <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
              <Icon name="close" size={24} color={colors.gray600} />
            </TouchableOpacity>
          </View>

          <FlatList
            data={formFields}
            renderItem={renderFormField}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.flatListContent}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    width: '90%',
    maxHeight: '90%',
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.gray800,
  },
  closeButton: {
    padding: 5,
  },
  flatListContent: {
    paddingBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.gray700,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.gray300,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.gray800,
    backgroundColor: colors.white,
  },
  inputError: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
  },
  submitError: {
    textAlign: 'center',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
    marginBottom: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.gray100,
    borderWidth: 1,
    borderColor: colors.gray300,
  },
  cancelButtonText: {
    color: colors.gray700,
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: colors.primary,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  googleLoader: {
    position: 'absolute',
    right: 12,
    top: 40,
  },
});

export default AddressForm;