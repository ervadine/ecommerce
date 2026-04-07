// screens/TermsOfServiceScreen.js
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../constants/colors';
import { selectCompany } from '../store/redux/companySlice';
import { useSelector } from 'react-redux';

const TermsOfServiceScreen = ({ navigation }) => {
  const effectiveDate = 'January 15, 2025';
  const company = useSelector(selectCompany);

  const handleLinkPress = (url) => {
    Linking.openURL(url);
  };

  // Extract terms of service from company data or use fallback
  const termsOfService = company?.policy?.termsOfService || '';
  
  // Parse the terms of service text into sections if needed
  // Or display as formatted text
  const formatTermsText = (text) => {
    if (!text) return null;
    // Split by double newlines or common section markers
    const sections = text.split(/\n\n|\r\n\r\n/);
    return sections.map((section, index) => {
      // Check if section starts with a common heading pattern
      const lines = section.split('\n');
      const firstLine = lines[0];
      if (firstLine.match(/^[A-Z][a-z]+(\s+[A-Z][a-z]+)*$/)) {
        return (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{firstLine}</Text>
            {lines.slice(1).map((line, lineIndex) => (
              <Text key={lineIndex} style={styles.sectionText}>
                {line.trim()}
              </Text>
            ))}
          </View>
        );
      }
      return (
        <View key={index} style={styles.section}>
          <Text style={styles.sectionText}>{section}</Text>
        </View>
      );
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Terms of Service</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <Text style={styles.effectiveDate}>Effective: {effectiveDate}</Text>

        {termsOfService ? (
          formatTermsText(termsOfService)
        ) : (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Acceptance of Terms</Text>
              <Text style={styles.sectionText}>
                By downloading, accessing, or using the {company?.name || 'Dar Collection'} mobile application, you agree 
                to be bound by these Terms of Service. If you disagree with any part of these terms, 
                please do not use our app.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account Registration</Text>
              <Text style={styles.sectionText}>
                To access certain features, you must create an account. You agree to:
              </Text>
              <Text style={styles.bulletText}>
                • Provide accurate and complete information{'\n'}
                • Maintain the security of your password{'\n'}
                • Accept responsibility for all activities under your account{'\n'}
                • Notify us immediately of any unauthorized use
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Products and Pricing</Text>
              <Text style={styles.sectionText}>
                • We strive to display accurate product information, including colors, sizes, and pricing{'\n'}
                • Prices are subject to change without notice{'\n'}
                • We reserve the right to modify or discontinue products{'\n'}
                • In case of pricing errors, we may cancel orders at our discretion
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Orders and Payments</Text>
              <Text style={styles.sectionText}>
                • All orders are subject to acceptance and availability{'\n'}
                • We accept various payment methods as displayed in the app{'\n'}
                • You agree to pay all charges associated with your order{'\n'}
                • We reserve the right to refuse or cancel orders{'\n'}
                • Order confirmation does not guarantee acceptance
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Shipping and Delivery</Text>
              <Text style={styles.sectionText}>
                {company?.policy?.shippingPolicy || '• Delivery times are estimates and not guaranteed\n• Risk of loss transfers to you upon delivery\n• Shipping costs are calculated at checkout\n• International orders may incur customs fees'}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Returns and Refunds</Text>
              <Text style={styles.sectionText}>
                {company?.policy?.returnPolicy || '• Most items can be returned within 30 days of delivery\n• Items must be unused and in original packaging\n• Refunds are processed to the original payment method\n• Return shipping costs may apply\n• Some items are final sale (see product description)'}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Intellectual Property</Text>
              <Text style={styles.sectionText}>
                All content in the {company?.name || 'Dar Collection'} app, including logos, images, text, and designs, 
                is our intellectual property and protected by copyright laws. You may not copy, 
                modify, or distribute our content without permission.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>User Conduct</Text>
              <Text style={styles.sectionText}>
                You agree not to:
              </Text>
              <Text style={styles.bulletText}>
                • Use the app for any illegal purpose{'\n'}
                • Harass, abuse, or harm others{'\n'}
                • Post false or misleading information{'\n'}
                • Interfere with app security features{'\n'}
                • Scrape or copy data without authorization
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>User-Generated Content</Text>
              <Text style={styles.sectionText}>
                By submitting reviews, photos, or other content, you grant {company?.name || 'Dar Collection'} a 
                non-exclusive, royalty-free license to use, modify, and display your content 
                for promotional purposes.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Termination</Text>
              <Text style={styles.sectionText}>
                We may terminate or suspend your account immediately for violations of these terms. 
                You may delete your account at any time through app settings.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Disclaimer of Warranties</Text>
              <Text style={styles.sectionText}>
                The app is provided "as is" without warranties of any kind. We do not guarantee 
                that the app will be uninterrupted or error-free.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Limitation of Liability</Text>
              <Text style={styles.sectionText}>
                To the maximum extent permitted by law, {company?.name || 'Dar Collection'} shall not be liable for any 
                indirect, incidental, or consequential damages arising from your use of the app.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Indemnification</Text>
              <Text style={styles.sectionText}>
                You agree to indemnify and hold {company?.name || 'Dar Collection'} harmless from any claims arising 
                from your violation of these terms or misuse of the app.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Governing Law</Text>
              <Text style={styles.sectionText}>
                These terms are governed by the laws of the State of {company?.address?.state || 'New York'}, without regard to 
                conflict of law principles.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Changes to Terms</Text>
              <Text style={styles.sectionText}>
                We may update these terms periodically. Continued use of the app after changes 
                constitutes acceptance of the new terms.
              </Text>
            </View>
          </>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <Text style={styles.sectionText}>
            For questions about these Terms of Service, contact us at:
          </Text>
          <TouchableOpacity onPress={() => handleLinkPress(`mailto:${company?.email || 'legal@darcollection.com'}`)}>
            <Text style={styles.linkText}>📧 {company?.email || 'legal@darcollection.com'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleLinkPress(`tel:${company?.phone || '+1234567890'}`)}>
            <Text style={styles.linkText}>📞 {company?.phone || '+1 (234) 567-890'}</Text>
          </TouchableOpacity>
          <Text style={styles.sectionText}>
            📍 {company?.name || 'Dar Collection'} Legal Department{'\n'}
            {company?.address?.street || '123 Fashion Avenue'}{'\n'}
            {company?.address?.city && `${company.address.city}, `}
            {company?.address?.state && `${company.address.state} `}
            {company?.address?.zipCode || '10001'}{'\n'}
            {company?.address?.country || 'United States'}
          </Text>
        </View>

        <View style={styles.agreementBox}>
          <Text style={styles.agreementText}>
            By using {company?.name || 'Dar Collection'}, you acknowledge that you have read, understood, and agree 
            to be bound by these Terms of Service and our Privacy Policy.
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.acceptButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.acceptButtonText}>I Agree to the Terms</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    backgroundColor: colors.white,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  placeholder: {
    width: 40,
  },
  content: {
    padding: 20,
  },
  effectiveDate: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  bulletText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginLeft: 8,
    marginBottom: 4,
  },
  linkText: {
    fontSize: 14,
    color: colors.primary,
    marginBottom: 8,
    textDecorationLine: 'underline',
  },
  agreementBox: {
    backgroundColor: colors.gray100,
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  agreementText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textPrimary,
    textAlign: 'center',
    fontWeight: '500',
  },
  acceptButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 40,
  },
  acceptButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TermsOfServiceScreen;