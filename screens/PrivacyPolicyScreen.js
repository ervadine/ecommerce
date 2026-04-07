// screens/PrivacyPolicyScreen.js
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

const PrivacyPolicyScreen = ({ navigation }) => {
  const lastUpdated = 'January 15, 2025';
  const company = useSelector(selectCompany);

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${company?.email || 'privacy@darcollection.com'}`);
  };

  const handlePhonePress = () => {
    Linking.openURL(`tel:${company?.phone || '+1234567890'}`);
  };

  const handleLinkPress = (url) => {
    Linking.openURL(url);
  };

  // Extract privacy policy from company data
  const privacyPolicy = company?.policy?.privacyPolicy || '';

  const formatPrivacyText = (text) => {
    if (!text) return null;
    
    // Parse the privacy policy text
    const sections = [];
    const lines = text.split('\n');
    let currentSection = { title: '', content: [] };
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Check if line looks like a section header (ends with colon or is all caps/short)
      if (line.match(/^[A-Z][a-z]+(\s+[A-Z][a-z]+)*:$/) || 
          (line.length < 50 && (line.toUpperCase() === line || line.endsWith(':')))) {
        if (currentSection.title || currentSection.content.length) {
          sections.push({ ...currentSection });
        }
        currentSection = { title: line.replace(':', ''), content: [] };
      } else {
        currentSection.content.push(line);
      }
    }
    
    if (currentSection.title || currentSection.content.length) {
      sections.push(currentSection);
    }
    
    return sections.map((section, index) => (
      <View key={index} style={styles.section}>
        {section.title && (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        {section.content.map((paragraph, pIndex) => (
          <Text key={pIndex} style={styles.sectionText}>
            {paragraph}
          </Text>
        ))}
      </View>
    ));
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
        <Text style={styles.title}>Privacy Policy</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <Text style={styles.lastUpdated}>Last Updated: {lastUpdated}</Text>

        {privacyPolicy ? (
          formatPrivacyText(privacyPolicy)
        ) : (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Introduction</Text>
              <Text style={styles.sectionText}>
                Welcome to {company?.name || 'Dar Collection'}. We respect your privacy and are committed to protecting your personal data. 
                This privacy policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Information We Collect</Text>
              <Text style={styles.sectionSubtitle}>Personal Data:</Text>
              <Text style={styles.sectionText}>
                • Name, email address, phone number, and shipping address{'\n'}
                • Account credentials and profile information{'\n'}
                • Payment information (processed securely through our payment partners){'\n'}
                • Order history and preferences
              </Text>
              
              <Text style={styles.sectionSubtitle}>Usage Data:</Text>
              <Text style={styles.sectionText}>
                • Device information and IP address{'\n'}
                • Browsing behavior and search history{'\n'}
                • App interactions and feature usage{'\n'}
                • Location data (with your permission)
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>How We Use Your Information</Text>
              <Text style={styles.sectionText}>
                • Process and fulfill your orders{'\n'}
                • Manage your account and provide customer support{'\n'}
                • Personalize your shopping experience{'\n'}
                • Send order updates and promotional offers (with your consent){'\n'}
                • Improve our products and services{'\n'}
                • Detect and prevent fraud
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Information Sharing</Text>
              <Text style={styles.sectionText}>
                We do not sell your personal information. We may share your data with:
              </Text>
              <Text style={styles.sectionText}>
                • Service providers (payment processors, shipping partners){'\n'}
                • Legal authorities when required by law{'\n'}
                • Business partners with your consent
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Security</Text>
              <Text style={styles.sectionText}>
                We implement industry-standard security measures to protect your data, including encryption, 
                secure servers, and regular security audits. However, no method of transmission over the 
                internet is 100% secure.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Rights</Text>
              <Text style={styles.sectionText}>
                You have the right to:{'\n'}
                • Access your personal data{'\n'}
                • Correct inaccurate data{'\n'}
                • Delete your account and data{'\n'}
                • Opt-out of marketing communications{'\n'}
                • Data portability
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Cookies and Tracking</Text>
              <Text style={styles.sectionText}>
                We use cookies and similar technologies to enhance your experience, analyze usage, 
                and personalize content. You can manage cookie preferences in your device settings.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Children's Privacy</Text>
              <Text style={styles.sectionText}>
                {company?.name || 'Dar Collection'} does not knowingly collect information from children under 13. 
                If you believe a child has provided us with personal data, please contact us.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Third-Party Links</Text>
              <Text style={styles.sectionText}>
                Our app may contain links to third-party websites. We are not responsible for their 
                privacy practices. Please review their privacy policies.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Changes to This Policy</Text>
              <Text style={styles.sectionText}>
                We may update this privacy policy periodically. We will notify you of any material 
                changes via email or in-app notification.
              </Text>
            </View>
          </>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          <Text style={styles.sectionText}>
            If you have questions about this privacy policy, please contact us:
          </Text>
          <TouchableOpacity onPress={handleEmailPress}>
            <Text style={styles.linkText}>📧 {company?.email || 'privacy@darcollection.com'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handlePhonePress}>
            <Text style={styles.linkText}>📞 {company?.phone || '+1 (234) 567-890'}</Text>
          </TouchableOpacity>
          <Text style={styles.sectionText}>
            📍 {company?.name || 'Dar Collection'} HQ{'\n'}
            {company?.address?.street || '123 Fashion Avenue'}{'\n'}
            {company?.address?.city && `${company.address.city}, `}
            {company?.address?.state && `${company.address.state} `}
            {company?.address?.zipCode || '10001'}{'\n'}
            {company?.address?.country || 'United States'}
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.acceptButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.acceptButtonText}>I Understand</Text>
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
  lastUpdated: {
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
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  linkText: {
    fontSize: 14,
    color: colors.primary,
    marginBottom: 8,
    textDecorationLine: 'underline',
  },
  acceptButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  acceptButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PrivacyPolicyScreen;