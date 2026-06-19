import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
   
  ScrollView, 
  TouchableOpacity, 
  FlatList,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY, SHADOWS } from '../../../src/shared/theme/theme';
import { Card, Avatar, Button, SkeletonLoader } from '../../../src/shared/components/UIComponents';
import { useAuthStore } from '../../../src/modules/auth/authStore';
import { useCasesQuery, useHearingsQuery } from '../../../src/modules/case/caseHooks';
import { useClientsQuery } from '../../../src/modules/client/clientHooks';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

export default function AdvocateDashboard() {
  const session = useAuthStore(state => state.session);
  const logout = useAuthStore(state => state.logout);

  const advocateId = session?.profileId || 'adv-1';

  const { data: allCases = [], isLoading: casesLoading } = useCasesQuery();
  const { data: hearings = [], isLoading: hearingsLoading } = useHearingsQuery(advocateId);
  const { data: clients = [], isLoading: clientsLoading } = useClientsQuery();

  const cases = allCases.filter(c => c.advocateId === advocateId);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleAddCase = () => {
    router.push('/(advocate)/add-case');
  };

  const activeCasesCount = cases.filter(c => c.status === 'Active').length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.profileInfo}>
          <Avatar name={session?.name || 'Advocate'} size={44} />
          <View style={styles.profileText}>
            <Text style={styles.welcomeText}>Welcome Counsel,</Text>
            <Text style={styles.nameText}>{session?.name || 'Advocate User'}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Statistics Widgets */}
        <View style={styles.statsRow}>
          <Card style={[styles.statsCard, { flex: 1 }]}>
            <View style={styles.statsIconWrapper}>
              <Ionicons name="briefcase" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.statsValue}>
              {casesLoading ? <ActivityIndicator size="small" color={COLORS.primary} /> : activeCasesCount}
            </Text>
            <Text style={styles.statsLabel}>Active Cases</Text>
          </Card>

          <Card style={[styles.statsCard, { flex: 1, marginLeft: SPACING.md }]}>
            <View style={[styles.statsIconWrapper, { backgroundColor: '#EEF2FF' }]}>
              <Ionicons name="people" size={24} color="#4F46E5" />
            </View>
            <Text style={styles.statsValue}>
              {clientsLoading ? <ActivityIndicator size="small" color="#4F46E5" /> : clients.length}
            </Text>
            <Text style={styles.statsLabel}>Total Clients</Text>
          </Card>
        </View>

        {/* Upcoming Hearings */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Hearings</Text>
          <Text style={styles.sectionAction}>Calendar</Text>
        </View>

        {hearingsLoading ? (
          <View style={{ paddingHorizontal: SPACING.lg }}>
            <SkeletonLoader height={80} style={{ marginBottom: SPACING.md }} />
            <SkeletonLoader height={80} />
          </View>
        ) : hearings.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={32} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No upcoming hearings scheduled.</Text>
          </Card>
        ) : (
          <FlatList
            horizontal
            data={hearings}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hearingsList}
            renderItem={({ item }) => (
              <Card style={styles.hearingCard}>
                <View style={styles.hearingHeader}>
                  <View style={styles.hearingBadge}>
                    <Text style={styles.hearingBadgeText}>HEARING</Text>
                  </View>
                  <Text style={styles.hearingTime}>{item.hearingTime}</Text>
                </View>
                <Text style={styles.hearingTitle} numberOfLines={1}>
                  {item.caseName}
                </Text>
                <Text style={styles.hearingSub}>{item.stNumber}</Text>
                <View style={styles.hearingFooter}>
                  <Ionicons name="location" size={14} color={COLORS.primary} />
                  <Text style={styles.hearingLocation} numberOfLines={1}>
                    {item.court}
                  </Text>
                </View>
                <View style={styles.dateLabel}>
                  <Text style={styles.dateLabelText}>
                    {dayjs(item.hearingDate).format('DD MMM YYYY')}
                  </Text>
                </View>
              </Card>
            )}
          />
        )}

        {/* Client Requests & Tasks */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Linked Clients</Text>
          {clientsLoading ? (
            <SkeletonLoader height={60} />
          ) : (
            clients.slice(0, 3).map((client) => (
              <Card key={client.id} style={styles.clientListItem}>
                <Avatar name={client.name} photoUrl={client.photo} size={40} />
                <View style={styles.clientListContent}>
                  <Text style={styles.clientListName}>{client.name}</Text>
                  <Text style={styles.clientListMeta}>{client.legalInterest}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push('/(advocate)/chats')}
                  style={styles.clientListBtn}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </Card>
            ))
          )}
        </View>

        {/* Document Template Shortcuts */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Quick Templates</Text>
          <View style={styles.templatesGrid}>
            <TouchableOpacity 
              activeOpacity={0.8} 
              onPress={() => router.push('/(advocate)/templates')}
              style={styles.templateShortcut}
            >
              <Ionicons name="document-text" size={24} color={COLORS.primary} />
              <Text style={styles.templateShortcutText}>Vakalatnama</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              activeOpacity={0.8} 
              onPress={() => router.push('/(advocate)/templates')}
              style={[styles.templateShortcut, { marginLeft: SPACING.md }]}
            >
              <Ionicons name="shield-checkmark" size={24} color="#10B981" />
              <Text style={styles.templateShortcutText}>Bail App</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Add Case Button */}
      <TouchableOpacity 
        activeOpacity={0.8} 
        onPress={handleAddCase} 
        style={styles.floatingBtn}
      >
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    height: 70,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileText: {
    marginLeft: SPACING.sm,
  },
  welcomeText: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
  },
  nameText: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  logoutBtn: {
    padding: 8,
  },
  scrollContainer: {
    paddingVertical: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  statsCard: {
    alignItems: 'flex-start',
    padding: SPACING.md,
    marginBottom: 0,
  },
  statsIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statsValue: {
    fontSize: SIZES.h1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  statsLabel: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: SIZES.h2 - 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  sectionAction: {
    fontSize: SIZES.caption + 2,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  hearingsList: {
    paddingLeft: SPACING.lg,
    paddingRight: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  hearingCard: {
    width: 260,
    marginRight: SPACING.md,
    padding: SPACING.md,
    marginBottom: 0,
    position: 'relative',
  },
  hearingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  hearingBadge: {
    backgroundColor: '#FFEFE5',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  hearingBadgeText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
  },
  hearingTime: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.medium as any,
  },
  hearingTitle: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  hearingSub: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  hearingFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  hearingLocation: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    marginLeft: 4,
    flex: 1,
  },
  dateLabel: {
    position: 'absolute',
    top: -10,
    right: 12,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  dateLabelText: {
    fontSize: 9,
    color: COLORS.white,
    fontWeight: TYPOGRAPHY.weights.bold as any,
  },
  emptyCard: {
    marginHorizontal: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: SIZES.body - 1,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
  sectionContainer: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
  },
  clientListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  clientListContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  clientListName: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  clientListMeta: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  clientListBtn: {
    padding: 8,
  },
  templatesGrid: {
    flexDirection: 'row',
    marginTop: SPACING.md,
  },
  templateShortcut: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateShortcutText: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
    marginTop: 6,
  },
  floatingBtn: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS,
  },
});
