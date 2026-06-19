import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../src/shared/theme/theme';
import { BrandLogo } from '../src/shared/components/BrandLogo';
import { useSettingsStore } from '../src/modules/settings/settingsStore';
import { useAuthStore } from '../src/modules/auth/authStore';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const language = useSettingsStore(state => state.language);
  const session = useAuthStore(state => state.session);

  useEffect(() => {
    // Run intro animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      // Progress Bar loading animation
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2200,
        useNativeDriver: false, // width cannot use native driver
      }),
    ]).start();

    // Auto navigate after 2.6 seconds
    const timer = setTimeout(() => {
      if (!language) {
        router.replace('/language');
      } else if (!session || !session.token) {
        router.replace('/login');
      } else if (!session.role) {
        router.replace('/role-select');
      } else if (session.role === 'Advocate') {
        if (!session.isRegistered) {
          router.replace('/register-advocate');
        } else {
          router.replace('/(advocate)/(tabs)/dashboard');
        }
      } else {
        if (!session.isRegistered) {
          router.replace('/register-client');
        } else {
          router.replace('/(client)/dashboard');
        }
      }
    }, 2600);

    return () => clearTimeout(timer);
  }, [language, session]);

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.logoContainer, 
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
        ]}
      >
        <BrandLogo size={100} />
        <Text style={styles.appName}>Knowledge App</Text>
        <Text style={styles.appSubtitle}>The Digital Legal Companion</Text>
      </Animated.View>

      {/* Visual Loading Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBarBg}>
          <Animated.View style={[styles.progressBarActive, { width: barWidth }]} />
        </View>
      </View>

      {/* Security Status Indicator */}
      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <View style={styles.securityBadge}>
          <Ionicons name="shield-checkmark" size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
          <Text style={styles.securityText}>SECURED</Text>
        </View>
        <Text style={styles.versionText}>Version 1.0.0 (Expo SDK 54)</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1B18', // Rich Charcoal Dark Slate
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: SIZES.title,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.white,
    letterSpacing: 1,
    marginTop: SPACING.lg,
  },
  appSubtitle: {
    fontSize: SIZES.body - 2,
    color: '#D1C7BD',
    marginTop: SPACING.xs,
    fontWeight: TYPOGRAPHY.weights.medium as any,
  },
  progressContainer: {
    width: '60%',
    height: 4,
    marginTop: SPACING.xxl * 1.5,
  },
  progressBarBg: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarActive: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    borderColor: 'rgba(255, 107, 0, 0.3)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  securityText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  versionText: {
    fontSize: SIZES.caption,
    color: '#8A7E72',
  },
});
