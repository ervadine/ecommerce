// screens/HelpSupportScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useDispatch, useSelector } from 'react-redux';
import { colors } from '../constants/colors';
import { sendMessage, selectMessageError, selectMessageLoading, selectMessageSuccess, clearMessageState } from '../store/redux/messageSlice';
import { selectUser } from '../store/redux/authSlice';
import { selectCompany } from '../store/redux/companySlice';
import styles from '../styles/helpSupportStyle';

const HelpSupportScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const company = useSelector(selectCompany);
  const messageLoading = useSelector(selectMessageLoading);
  const messageError = useSelector(selectMessageError);
  const messageSuccess = useSelector(selectMessageSuccess);

  // Get company contact info with fallbacks
  const companyEmail = company?.email || 'support@darcollection.com';
  const companyPhone = company?.phone || '+1 (800) 555-1234';
  const companyName = company?.name || 'Dar Collection';

  const [formData, setFormData] = useState({
    name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email || '',
    email: user?.email || '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState({});

  // Clear message state when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearMessageState());
    };
  }, [dispatch]);

  // Handle success message
  useEffect(() => {
    if (messageSuccess) {
      Alert.alert(
        'Message Sent!',
        `Thank you for contacting ${companyName}. Our support team will get back to you within 24-48 hours.`,
        [
          {
            text: 'OK',
            onPress: () => {
              dispatch(clearMessageState());
              navigation.goBack();
            },
          },
        ]
      );
    }
  }, [messageSuccess, dispatch, navigation, companyName]);

  // Handle error message
  useEffect(() => {
    if (messageError) {
      Alert.alert('Error', messageError);
      dispatch(clearMessageState());
    }
  }, [messageError, dispatch]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendMessage = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(sendMessage(formData)).unwrap();
    } catch (error) {
      console.error('Send message error:', error);
      Alert.alert('Error', error);
    }
  };

  const handleCallSupport = () => {
    // Remove any non-digit characters from phone number for dialing
    const phoneNumber = companyPhone.replace(/\D/g, '');
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleEmailSupport = () => {
    Linking.openURL(`mailto:${companyEmail}`);
  };

  const faqItems = [
    {
      question: 'How do I track my order?',
      answer: 'You can track your order from the "My Orders" section in your profile. Each order has a tracking number that you can use to check the current status.',
    },
    {
      question: 'What is your return policy?',
      answer: company?.policy?.returnPolicy 
        ? company.policy.returnPolicy.split('\n')[0] 
        : 'We offer a 30-day return policy for unused items in original packaging. Contact support to initiate a return.',
    },
    {
      question: 'How long does shipping take?',
      answer: company?.policy?.shippingPolicy
        ? company.policy.shippingPolicy.split('\n').find(line => line.includes('Processing') || line.includes('business days')) || 'Standard shipping takes 3-5 business days. Express shipping takes 1-2 business days.'
        : 'Standard shipping takes 3-5 business days. Express shipping takes 1-2 business days.',
    },
    {
      question: 'How do I cancel my order?',
      answer: 'Orders can be cancelled within 1 hour of placing them or before they are shipped. Go to "My Orders" and select the order to cancel.',
    },
  ];

  const [expandedFaq, setExpandedFaq] = useState(null);

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  // Format business hours from company data
  const getBusinessHours = () => {
    if (company?.businessHours) {
      const hours = company.businessHours;
      return `${hours.monday || '9:00 AM - 6:00 PM'} (Mon-Fri)`;
    }
    return 'Mon-Fri, 9AM - 6PM EST';
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Contact Options */}
        <View style={styles.contactOptions}>
          <TouchableOpacity style={styles.contactCard} onPress={handleCallSupport}>
            <View style={[styles.contactIcon, { backgroundColor: colors.primary + '15' }]}>
              <Icon name="call-outline" size={28} color={colors.primary} />
            </View>
            <Text style={styles.contactTitle}>Call Us</Text>
            <Text style={styles.contactNumber}>{companyPhone}</Text>
            <Text style={styles.contactHours}>{getBusinessHours()}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={handleEmailSupport}>
            <View style={[styles.contactIcon, { backgroundColor: colors.primary + '15' }]}>
              <Icon name="mail-outline" size={28} color={colors.primary} />
            </View>
            <Text style={styles.contactTitle}>Email Us</Text>
            <Text style={styles.contactEmail}>{companyEmail}</Text>
            <Text style={styles.contactHours}>Response within 24h</Text>
          </TouchableOpacity>
        </View>

        {/* Contact Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Send us a message</Text>
          
          {/* Name Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View style={[styles.inputContainer, errors.name && styles.inputError]}>
              <Icon name="person-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                editable={!messageLoading}
              />
            </View>
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Email Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={[styles.inputContainer, errors.email && styles.inputError]}>
              <Icon name="mail-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your email address"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!messageLoading}
              />
            </View>
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>

          {/* Subject Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Subject</Text>
            <View style={[styles.inputContainer, errors.subject && styles.inputError]}>
              <Icon name="chatbubble-outline" size={20} color={colors.gray400} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="What is this regarding?"
                value={formData.subject}
                onChangeText={(text) => setFormData({ ...formData, subject: text })}
                editable={!messageLoading}
              />
            </View>
            {errors.subject && <Text style={styles.errorText}>{errors.subject}</Text>}
          </View>

          {/* Message Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Message</Text>
            <View style={[styles.textAreaContainer, errors.message && styles.inputError]}>
              <TextInput
                style={styles.textArea}
                placeholder="Describe your issue or question in detail..."
                value={formData.message}
                onChangeText={(text) => setFormData({ ...formData, message: text })}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                editable={!messageLoading}
              />
            </View>
            {errors.message && <Text style={styles.errorText}>{errors.message}</Text>}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, messageLoading && styles.submitButtonDisabled]}
            onPress={handleSendMessage}
            disabled={messageLoading}
          >
            {messageLoading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Icon name="send-outline" size={20} color={colors.white} />
                <Text style={styles.submitButtonText}>Send Message</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* FAQ Section */}
        <View style={styles.faqContainer}>
          <Text style={styles.faqTitle}>Frequently Asked Questions</Text>
          
          {faqItems.map((item, index) => (
            <View key={index} style={styles.faqItem}>
              <TouchableOpacity
                style={styles.faqQuestion}
                onPress={() => toggleFaq(index)}
              >
                <Text style={styles.faqQuestionText}>{item.question}</Text>
                <Icon
                  name={expandedFaq === index ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.gray600}
                />
              </TouchableOpacity>
              {expandedFaq === index && (
                <Text style={styles.faqAnswer}>{item.answer}</Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default HelpSupportScreen;