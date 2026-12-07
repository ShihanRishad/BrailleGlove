import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { NativeModules, Platform } from 'react-native';
import { ThemeProvider, useAppTheme } from '../contexts/ThemeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
}

function AppNavigator() {
  const { isDark } = useAppTheme();

  useEffect(() => {
    if (Platform.OS === 'android') {
      // Safely check if the native module is actually compiled into the app
      if (NativeModules.ExpoNavigationBar) {
        try {
          const NavigationBar = require('expo-navigation-bar');
          NavigationBar.setBackgroundColorAsync(
            isDark ? '#121212' : '#FFFFFF'
          );
          NavigationBar.setButtonStyleAsync(
            isDark ? 'light' : 'dark'
          );
        } catch (e) {
          console.warn('NavigationBar error:', e);
        }
      }
    }
  }, [isDark]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: isDark ? '#121212' : '#FFFFFF',
        },
      }}
    >
      <Stack.Screen name="index" />
    </Stack>
  );
}
