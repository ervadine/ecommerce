// components/ErrorBoundary.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      currentScreen: null,
      errorStack: [],
    };
    
    // Track navigation state
    this.navigationState = null;
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo,
      errorStack: this.getErrorStack(errorInfo),
    });

    // Log error for debugging
    console.error('ErrorBoundary caught an error:', error);
    console.error('Error Info:', errorInfo);
    
    // Save error log
    this.logError(error, errorInfo);
  }

  componentDidMount() {
    // Track navigation changes
    this.unsubscribeNavigation = this.props.navigation?.addListener('state', (e) => {
      this.navigationState = e.data.state;
      this.updateCurrentScreen();
    });
  }

  componentWillUnmount() {
    if (this.unsubscribeNavigation) {
      this.unsubscribeNavigation();
    }
  }

  updateCurrentScreen = () => {
    if (this.navigationState) {
      const currentRoute = this.getActiveRouteName(this.navigationState);
      this.setState({ currentScreen: currentRoute });
    }
  };

  getActiveRouteName = (navigationState) => {
    if (!navigationState) {
      return null;
    }
    
    const route = navigationState.routes[navigationState.index];
    
    // If nested navigator, dive deeper
    if (route.state) {
      return this.getActiveRouteName(route.state);
    }
    
    return route.name;
  };

  getErrorStack = (errorInfo) => {
    if (!errorInfo || !errorInfo.componentStack) {
      return [];
    }
    
    // Parse component stack to find screen names
    const stackLines = errorInfo.componentStack
      .split('\n')
      .filter(line => line.trim())
      .map(line => line.trim());
    
    return stackLines;
  };

  logError = async (error, errorInfo) => {
    try {
      const errorLog = {
        timestamp: new Date().toISOString(),
        screen: this.state.currentScreen,
        error: {
          message: error?.message,
          stack: error?.stack,
        },
        errorInfo: {
          componentStack: errorInfo?.componentStack,
        },
        navigationState: this.navigationState,
        platform: Platform.OS,
        version: this.props.appVersion || '1.0.0',
      };

      // Save to file
      const errorLogString = JSON.stringify(errorLog, null, 2);
      const logFileUri = `${FileSystem.cacheDirectory}error_${Date.now()}.json`;
      
      await FileSystem.writeAsStringAsync(logFileUri, errorLogString, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      console.log('Error logged to:', logFileUri);
    } catch (logError) {
      console.error('Failed to log error:', logError);
    }
  };

  shareErrorLog = async () => {
    try {
      const errorLog = {
        timestamp: new Date().toISOString(),
        screen: this.state.currentScreen,
        error: this.state.error?.toString(),
        errorStack: this.state.errorStack,
        navigationState: this.navigationState,
      };

      const errorLogString = JSON.stringify(errorLog, null, 2);
      const logFileUri = `${FileSystem.cacheDirectory}error_report_${Date.now()}.json`;
      
      await FileSystem.writeAsStringAsync(logFileUri, errorLogString, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(logFileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Share Error Report',
        });
      } else {
        Alert.alert('Sharing not available', 'Cannot share error report on this device.');
      }
    } catch (shareError) {
      console.error('Failed to share error:', shareError);
      Alert.alert('Error', 'Failed to share error report.');
    }
  };

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorStack: [],
    });
    
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorStack: [],
      currentScreen: null,
    });
    
    // Clear navigation state
    this.navigationState = null;
    
    // Navigate to home screen
    this.props.navigation?.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  renderErrorDetails = () => {
    const { error, errorStack, currentScreen } = this.state;

    return (
      <ScrollView style={styles.errorDetails}>
        <Text style={styles.errorDetailTitle}>Error Details</Text>
        
        <View style={styles.errorDetailSection}>
          <Text style={styles.errorDetailLabel}>Current Screen:</Text>
          <Text style={styles.errorDetailValue}>{currentScreen || 'Unknown'}</Text>
        </View>
        
        <View style={styles.errorDetailSection}>
          <Text style={styles.errorDetailLabel}>Error Message:</Text>
          <Text style={styles.errorDetailValue}>{error?.message || 'No message'}</Text>
        </View>
        
        <View style={styles.errorDetailSection}>
          <Text style={styles.errorDetailLabel}>Error Type:</Text>
          <Text style={styles.errorDetailValue}>{error?.name || 'Unknown'}</Text>
        </View>
        
        {errorStack.length > 0 && (
          <View style={styles.errorDetailSection}>
            <Text style={styles.errorDetailLabel}>Component Stack:</Text>
            {errorStack.map((line, index) => (
              <Text key={index} style={styles.errorStackLine}>
                {line}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    );
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>⚠️ Something went wrong</Text>
            <Text style={styles.subtitle}>
              We're sorry for the inconvenience. The app has encountered an error.
            </Text>
          </View>

          <View style={styles.content}>
            {this.renderErrorDetails()}

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={this.handleRetry}
              >
                <Text style={styles.buttonText}>Try Again</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={this.handleReset}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                  Go to Home
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.tertiaryButton]}
                onPress={this.shareErrorLog}
              >
                <Text style={[styles.buttonText, styles.tertiaryButtonText]}>
                  Share Error Report
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.helpSection}>
              <Text style={styles.helpTitle}>Need Help?</Text>
              <Text style={styles.helpText}>
                If the problem persists, please contact support with the error details.
              </Text>
              <Text style={styles.helpText}>
                Current screen: {this.state.currentScreen || 'Unknown'}
              </Text>
            </View>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 22,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  errorDetails: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    maxHeight: 300,
  },
  errorDetailTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  errorDetailSection: {
    marginBottom: 12,
  },
  errorDetailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 4,
  },
  errorDetailValue: {
    fontSize: 14,
    color: '#333333',
    backgroundColor: '#F5F5F5',
    padding: 8,
    borderRadius: 6,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  errorStackLine: {
    fontSize: 12,
    color: '#666666',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginBottom: 2,
  },
  actions: {
    gap: 12,
    marginBottom: 24,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  tertiaryButton: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
  },
  tertiaryButtonText: {
    color: '#666666',
  },
  helpSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 4,
  },
});

export default ErrorBoundary;