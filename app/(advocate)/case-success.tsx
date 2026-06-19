import React, { useState } from 'react';
import { StyleSheet, Text, View,  Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Button, Card } from '../../src/shared/components/UIComponents';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

export default function CaseSuccessScreen() {
  const params = useLocalSearchParams();
  const caseNumber = params.caseNumber as string || 'ST/450/2024';
  const clientName = params.clientName as string || 'Rohan Deshmukh';
  const hearingDate = params.hearingDate as string || '2026-06-15';

  // Notification Switches
  const [advSms, setAdvSms] = useState(true);
  const [advPush, setAdvPush] = useState(true);
  const [cliSms, setCliSms] = useState(true);
  const [cliPush, setCliPush] = useState(true);

  const handleDashboard = () => {
    router.replace('/(advocate)/(tabs)/dashboard');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        {/* Success Verification Icon */}
        <View style={styles.successHeader}>
          <View style={styles.iconCircle}>
            <Ionicons name="checkmark-circle" size={54} color={COLORS.success} />
          </View>
          <Text style={styles.successTitle}>Case Registered Successfully</Text>
          <Text style={styles.successSubtitle}>
            Filing verified. Case synced with secure judicial ledger.
          </Text>
        </View>

        {/* Case Summary */}
        <Card style={styles.receiptCard}>
          <Text style={styles.receiptTitle}>CASE SUMMARY</Text>
          
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Case Number / ST</Text>
            <Text style={styles.receiptValue}>{caseNumber}</Text>
          </View>
          <View style={styles.receiptDivider} />

          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Linked Client</Text>
            <Text style={styles.receiptValue}>{clientName}</Text>
          </View>
          <View style={styles.receiptDivider} />

          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Next Hearing</Text>
            <Text style={styles.receiptValue}>{dayjs(hearingDate).format('DD MMM YYYY')}</Text>
          </View>
        </Card>

        {/* Notification Settings switches */}
        <Card style={styles.alertSettingsCard}>
          <Text style={styles.settingsGroupTitle}>NOTIFICATION SETTINGS</Text>
          
          {/* Advocate Portal */}
          <Text style={styles.subGroupTitle}>Advocate Portal</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>SMS Alerts</Text>
            <Switch
              value={advSms}
              onValueChange={setAdvSms}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : COLORS.white}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>App Push Notifications</Text>
            <Switch
              value={advPush}
              onValueChange={setAdvPush}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : COLORS.white}
            />
          </View>

          <View style={[styles.receiptDivider, { marginVertical: SPACING.sm }]} />

          {/* Client Updates */}
          <Text style={styles.subGroupTitle}>Client Updates</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>SMS Alerts</Text>
            <Switch
              value={cliSms}
              onValueChange={setCliSms}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : COLORS.white}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>App Push Notifications</Text>
            <Switch
              value={cliPush}
              onValueChange={setCliPush}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : COLORS.white}
            />
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Button
            title="Go to Dashboard"
            onPress={handleDashboard}
            icon="home-outline"
            style={styles.actionBtn}
          />
          <Button
            title="View Case Timeline"
            onPress={handleDashboard}
            variant="secondary"
            icon="time-outline"
            style={[styles.actionBtn, { marginTop: SPACING.sm }]}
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
    justifyContent: 'center',
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  successTitle: {
    fontSize: SIZES.h2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: SIZES.body - 2,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  receiptCard: {
    borderColor: '#D1FAE5',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  receiptTitle: {
    fontSize: SIZES.caption,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  receiptLabel: {
    fontSize: SIZES.body - 2,
    color: COLORS.textMuted,
  },
  receiptValue: {
    fontSize: SIZES.body - 2,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
  },
  receiptDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.5,
  },
  alertSettingsCard: {
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  settingsGroupTitle: {
    fontSize: SIZES.caption,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  subGroupTitle: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
    marginTop: 4,
    marginBottom: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  switchLabel: {
    fontSize: SIZES.body - 2,
    color: COLORS.text,
  },
  actionsContainer: {
    width: '100%',
  },
  actionBtn: {
    width: '100%',
  },
});
