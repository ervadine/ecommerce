// components/EnhancedErrorBoundary.js
import React from 'react';
import { NavigationContainerRef } from '@react-navigation/native';
import ErrorBoundary from './ErrorBoundary';

// Create navigation reference
export const navigationRef = React.createRef();

// Function to get current route name
export function getCurrentRoute() {
  if (navigationRef.current) {
    return navigationRef.current.getCurrentRoute()?.name;
  }
  return null;
}

// HOC to wrap screens with error tracking
export const withErrorBoundary = (ScreenComponent, screenName) => {
  return (props) => {
    return (
      <ErrorBoundary screenName={screenName} {...props}>
        <ScreenComponent {...props} />
      </ErrorBoundary>
    );
  };
};

// Main App Error Boundary
export const AppErrorBoundary = ({ children }) => {
  return (
    <ErrorBoundary navigation={navigationRef.current}>
      {children}
    </ErrorBoundary>
  );
};