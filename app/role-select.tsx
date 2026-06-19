import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
   
  TouchableOpacity 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../src/shared/theme/theme';
import { Button } from '../src/shared/components/UIComponents';
import { useAuthStore } from '../src/modules/auth/authStore';
import { Ionicons } from '@expo/vector-icons';

export default function RoleSelectScreen() {
  const [selectedRole, setSelectedRole] = useState<'Advocate' | 'Client' | null>(null);
  const selectRoleStore = useAuthStore(state => state.selectRole);
  const authLoading = useAuthStore(state => state.isLoading);
  const session = useAuthStore(state => state.session);

  const handleNext = async () => {
    if (!selectedRole) return;
    try {
      await selectRoleStore(selectedRole);
      
      if (selectedRole === 'Advocate') {
        router.replace('/register-advocate');
      } else {
        router.replace('/register-client');
      }
    } catch (err) {
      console.error('Failed to select role', err);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Define Your Role</Text>
          <Text style={styles.subtitle}>Select your account type to configure your specialized legal workspace.</Text>
        </View>

        <View style={styles.cardsContainer}>
          {/* Advocate Role Card */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setSelectedRole('Advocate')}
            style={[
              styles.roleCard,
              selectedRole === 'Advocate' && styles.roleCardSelected,
            ]}
          >
            <View style={[styles.iconWrapper, selectedRole === 'Advocate' && styles.iconWrapperSelected]}>
              <Ionicons 
                name="briefcase" 
                size={36} 
                color={selectedRole === 'Advocate' ? COLORS.white : COLORS.primary} 
              />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, selectedRole === 'Advocate' && styles.cardTitleSelected]}>
                Legal Counsel (Advocate)
              </Text>
              <Text style={styles.cardDesc}>
                Register cases, manage court schedules, organize client matters, and draft legal filings.
              </Text>
            </View>
            <View style={[styles.radio, selectedRole === 'Advocate' && styles.radioSelected]}>
              {selectedRole === 'Advocate' && <View style={styles.radioInner} />}
            </View>
          </TouchableOpacity>

          {/* Client Role Card */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setSelectedRole('Client')}
            style={[
              styles.roleCard,
              selectedRole === 'Client' && styles.roleCardSelected,
            ]}
          >
            <View style={[styles.iconWrapper, selectedRole === 'Client' && styles.iconWrapperSelected]}>
              <Ionicons 
                name="person" 
                size={36} 
                color={selectedRole === 'Client' ? COLORS.white : COLORS.primary} 
              />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, selectedRole === 'Client' && styles.cardTitleSelected]}>
                Client (Litigant)
              </Text>
              <Text style={styles.cardDesc}>
                Track your ongoing cases, view hearing dates, discover advocates, and access legal guidelines.
              </Text>
            </View>
            <View style={[styles.radio, selectedRole === 'Client' && styles.radioSelected]}>
              {selectedRole === 'Client' && <View style={styles.radioInner} />}
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleNext}
            disabled={!selectedRole}
            loading={authLoading}
            icon="arrow-forward"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    padding: SPACING.lg,
  },
  header: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.sm,
  },
  title: {
    fontSize: SIZES.title - 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.body - 2,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  cardsContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: SPACING.xxl,
  },
  roleCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  roleCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.accent,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  iconWrapperSelected: {
    backgroundColor: COLORS.primary,
  },
  cardContent: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  cardTitle: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginBottom: 4,
  },
  cardTitleSelected: {
    color: COLORS.primary,
  },
  cardDesc: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  footer: {
    paddingVertical: SPACING.md,
  },
});
