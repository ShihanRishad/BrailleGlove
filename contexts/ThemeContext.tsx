import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';

type Theme = 'light' | 'dark';

type ThemeContextValue = {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);
  const theme = selectedTheme ?? (systemColorScheme === 'dark' ? 'dark' : 'light');

  const value: ThemeContextValue = {
    theme,
    isDark: theme === 'dark',
    toggleTheme: () =>
      setSelectedTheme((current) => {
        const activeTheme = current ?? (systemColorScheme === 'dark' ? 'dark' : 'light');
        return activeTheme === 'dark' ? 'light' : 'dark';
      }),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
}
