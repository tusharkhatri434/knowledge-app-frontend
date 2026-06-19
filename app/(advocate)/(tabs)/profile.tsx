import React from 'react';
import { StyleSheet, Text, View,  ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../../src/shared/theme/theme';
import { Card, Avatar, Button, Header } from '../../../src/shared/components/UIComponents';
import { useAuthStore } from '../../../src/modules/auth/authStore';
import { useAdvocatesQuery } from '../../../src/modules/advocate/advocateHooks';
import { Ionicons } from '@expo/vector-icons';

export default function AdvocateProfileScreen() {
  const session = useAuthStore(state => state.session);
  const logout = useAuthStore(state => state.logout);
  const { data: advocates = [] } = useAdvocatesQuery();

  // Find current advocate detail in mock DB
  const advocateDetail = advocates.find(a => a.mobile === session?.mobile) || {
    registrationNumber: 'MAH/1234/2015',
    copNumber: 'COP-98765',
    barAssociation: 'Bombay Bar Association',
    court: 'Bombay High Court',
    location: 'Mumbai',
    practiceAreas: ['Civil', 'Criminal']
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Counsel Workspace Profile" />
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <Card style={styles.profileHeaderCard}>
          <Avatar name={session?.name || 'Advocate'} size={80} />
          <Text style={styles.name}>{session?.name || 'Advocate Counsel'}</Text>
          <Text style={styles.mobile}>+91 {session?.mobile}</Text>
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color={COLORS.white} style={{ marginRight: 4 }} />
            <Text style={styles.verifiedText}>GOVT VERIFIED COUNSEL</Text>
          </View>
        </Card>

        {/* License Credentials */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Licensing & Credentials</Text>
          <Card style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Bar Registration No</Text>
              <Text style={styles.infoValue}>{advocateDetail.registrationNumber}</Text>
            </View>
            <View style={styles.divider} />
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>COP Number</Text>
              <Text style={styles.infoValue}>{advocateDetail.copNumber}</Text>
            </View>
            <View style={styles.divider} />
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Bar Association</Text>
              <Text style={styles.infoValue}>{advocateDetail.barAssociation}</Text>
            </View>
          </Card>
        </View>

        {/* Jurisdictions & Focus */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jurisdiction & Practice Areas</Text>
          <Card style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Primary Court</Text>
              <Text style={styles.infoValue}>{advocateDetail.court}</Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Practice Focus</Text>
              <Text style={styles.infoValue}>
                {(advocateDetail.practiceAreas || []).join(', ')}
              </Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Work Location</Text>
              <Text style={styles.infoValue}>{advocateDetail.location}</Text>
            </View>
          </Card>
        </View>

        <View style={{ paddingHorizontal: SPACING.lg }}>
          <Button
            title="Log Out of Portal"
            onPress={handleLogout}
            variant="danger"
            icon="log-out-outline"
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    paddingVertical: SPACING.md,
  },
  profileHeaderCard: {
    marginHorizontal: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  name: {
    fontSize: SIZES.h2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  mobile: {
    fontSize: SIZES.body - 2,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: SPACING.md,
  },
  verifiedText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: SIZES.h3,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  infoCard: {
    padding: SPACING.md,
    marginBottom: 0,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  infoLabel: {
    fontSize: SIZES.body - 2,
    color: COLORS.textMuted,
  },
  infoValue: {
    fontSize: SIZES.body - 2,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
    textAlign: 'right',
    flex: 0.7,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.5,
  },
});
