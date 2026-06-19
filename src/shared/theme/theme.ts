import { Platform } from 'react-native';

export const COLORS = {
  primary: '#FF6B00',      // Premium Bhagwa Orange
  secondary: '#C95A00',    // Darker Bhagwa
  background: '#F7F7F7',   // Slate Off-White
  surface: '#FFFFFF',      // Pure White Card Background
  text: '#1D1D1D',         // Near Black for high readability
  textMuted: '#6B7280',    // Muted Gray
  border: '#E8D6CC',       // Warm beige-border
  success: '#22C55E',      // Green
  warning: '#F59E0B',      // Yellow
  danger: '#EF4444',       // Red
  accent: '#FFECE0',       // Light orange tint
  white: '#FFFFFF',
  shadowColor: '#1D1D1D',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const SIZES = {
  title: 28,
  h1: 24,
  h2: 20,
  h3: 18,
  body: 16,
  caption: 12,
};

export const SHADOWS = Platform.select({
  ios: {
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  android: {
    elevation: 3,
  },
  web: {
    boxShadow: '0px 2px 8px rgba(29, 29, 29, 0.08)',
  },
  default: {},
});

export const TYPOGRAPHY = {
  fontFamily: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'sans-serif',
  }),
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};
