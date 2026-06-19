import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { COLORS, SPACING, SIZES, TYPOGRAPHY, SHADOWS } from '../theme/theme';
import { Card, Header, Chip, Avatar } from './UIComponents';
import { useCaseDetailQuery, useCaseHearingsQuery } from '../../modules/case/caseHooks';
import { useAdvocatesQuery } from '../../modules/advocate/advocateHooks';

interface CaseDetailViewProps {
  /** 'advocate' shows counsel as "you"; 'client' shows the representing counsel */
  role: 'advocate' | 'client';
}

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  Active: { bg: '#DCFCE7', fg: COLORS.success },
  Closed: { bg: '#F1F5F9', fg: COLORS.textMuted },
  Scheduled: { bg: '#FFEFE5', fg: COLORS.primary },
  Completed: { bg: '#DCFCE7', fg: COLORS.success },
  Adjourned: { bg: '#FEF3C7', fg: '#B45309' },
};

export const CaseDetailView: React.FC<CaseDetailViewProps> = ({ role }) => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const caseId = String(id || '');

  const { data: caseItem, isLoading } = useCaseDetailQuery(caseId);
  const { data: hearings = [], isLoading: hearingsLoading } = useCaseHearingsQuery(caseId);
  const { data: advocates = [] } = useAdvocatesQuery();

  const counsel = caseItem ? advocates.find((a) => a.id === caseItem.advocateId) : undefined;

  const sortedHearings = [...hearings].sort(
    (a, b) => new Date(b.hearingDate).getTime() - new Date(a.hearingDate).getTime()
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="Case Details" onBackPress={() => router.back()} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!caseItem) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="Case Details" onBackPress={() => router.back()} />
        <View style={styles.centered}>
          <Ionicons name="folder-open-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>Case record not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusStyle = STATUS_COLORS[caseItem.status] || STATUS_COLORS.Active;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Case Details" onBackPress={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <Card style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Text style={styles.stNumber}>{caseItem.stNumber}</Text>
            <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.badgeText, { color: statusStyle.fg }]}>
                {caseItem.status.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.partiesRow}>
            <Text style={styles.partyName} numberOfLines={2}>{caseItem.plaintiff}</Text>
            <Text style={styles.vsText}>VERSUS</Text>
            <Text style={styles.partyName} numberOfLines={2}>{caseItem.defendants.join(', ')}</Text>
          </View>
        </Card>

        {/* Case Information */}
        <Text style={styles.sectionTitle}>Case Information</Text>
        <Card style={styles.infoCard}>
          <InfoRow icon="finger-print-outline" label="CNR Number" value={caseItem.cnrNumber || '—'} />
          <InfoRow icon="business-outline" label="Court / Jurisdiction" value={caseItem.court || '—'} />
          <InfoRow icon="shield-outline" label="Police Station" value={caseItem.policeStation || '—'} />
          {caseItem.smsNumber ? (
            <InfoRow icon="call-outline" label="Contact" value={caseItem.smsNumber} />
          ) : null}
          <InfoRow
            icon="calendar-outline"
            label="Next Hearing"
            value={caseItem.hearingDate ? dayjs(caseItem.hearingDate).format('DD MMMM YYYY') : 'Not scheduled'}
            isLast
          />
        </Card>

        {/* Acts */}
        {caseItem.acts && caseItem.acts.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Sections & Acts</Text>
            <View style={styles.chipsRow}>
              {caseItem.acts.map((act) => (
                <Chip key={act} label={act} selected style={styles.chip} />
              ))}
            </View>
          </>
        )}

        {/* Counsel */}
        <Text style={styles.sectionTitle}>
          {role === 'advocate' ? 'Lead Counsel' : 'Representing Counsel'}
        </Text>
        <Card style={styles.counselCard}>
          <Avatar name={counsel?.name || 'Advocate'} photoUrl={counsel?.photo} size={48} />
          <View style={styles.counselText}>
            <Text style={styles.counselName}>{counsel ? `Adv. ${counsel.name}` : 'Advocate'}</Text>
            <Text style={styles.counselMeta} numberOfLines={1}>
              {counsel?.practiceAreas?.join(' • ') || counsel?.court || 'Legal Practitioner'}
            </Text>
          </View>
          {counsel?.mobile ? (
            <View style={styles.counselContact}>
              <Ionicons name="call" size={16} color={COLORS.primary} />
              <Text style={styles.counselPhone}>{counsel.mobile}</Text>
            </View>
          ) : null}
        </Card>

        {/* Hearing Timeline */}
        <Text style={styles.sectionTitle}>Hearing Timeline</Text>
        {hearingsLoading ? (
          <Card style={styles.infoCard}>
            <ActivityIndicator color={COLORS.primary} />
          </Card>
        ) : sortedHearings.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="time-outline" size={28} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No hearing history recorded yet.</Text>
          </Card>
        ) : (
          <View style={styles.timeline}>
            {sortedHearings.map((h, idx) => {
              const hStatus = STATUS_COLORS[h.status] || STATUS_COLORS.Scheduled;
              const isLast = idx === sortedHearings.length - 1;
              return (
                <View key={h.id} style={styles.timelineRow}>
                  <View style={styles.timelineMarkerCol}>
                    <View style={styles.timelineDot} />
                    {!isLast && <View style={styles.timelineLine} />}
                  </View>
                  <Card style={styles.timelineCard}>
                    <View style={styles.timelineHeader}>
                      <Text style={styles.timelineDate}>
                        {dayjs(h.hearingDate).format('DD MMM YYYY')}
                        {h.hearingTime ? ` • ${h.hearingTime}` : ''}
                      </Text>
                      <View style={[styles.badge, { backgroundColor: hStatus.bg }]}>
                        <Text style={[styles.badgeText, { color: hStatus.fg }]}>
                          {String(h.status || 'Scheduled').toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    {h.purpose ? <Text style={styles.timelinePurpose}>{h.purpose}</Text> : null}
                    {h.court ? (
                      <View style={styles.timelineMetaRow}>
                        <Ionicons name="location-outline" size={13} color={COLORS.textMuted} />
                        <Text style={styles.timelineMeta} numberOfLines={1}>{h.court}</Text>
                      </View>
                    ) : null}
                  </Card>
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const InfoRow: React.FC<{ icon: any; label: string; value: string; isLast?: boolean }> = ({
  icon,
  label,
  value,
  isLast,
}) => (
  <View style={[styles.infoRow, !isLast && styles.infoRowBorder]}>
    <View style={styles.infoIcon}>
      <Ionicons name={icon} size={16} color={COLORS.primary} />
    </View>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: SPACING.lg },
  heroCard: { padding: SPACING.lg },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stNumber: {
    fontSize: SIZES.h2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
  },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeText: { fontSize: 9, fontWeight: TYPOGRAPHY.weights.bold as any },
  partiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  partyName: {
    flex: 0.42,
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
  },
  vsText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.textMuted,
  },
  sectionTitle: {
    fontSize: SIZES.h2 - 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  infoCard: { padding: SPACING.md },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  infoLabel: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    flex: 1,
  },
  infoValue: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
    maxWidth: '55%',
    textAlign: 'right',
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { marginRight: SPACING.sm, marginBottom: SPACING.sm },
  counselCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  counselText: { flex: 1, marginLeft: SPACING.md },
  counselName: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  counselMeta: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  counselContact: { flexDirection: 'row', alignItems: 'center' },
  counselPhone: {
    fontSize: SIZES.caption,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    marginLeft: 4,
  },
  timeline: { marginTop: SPACING.xs },
  timelineRow: { flexDirection: 'row' },
  timelineMarkerCol: { width: 24, alignItems: 'center' },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    marginTop: 18,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.border,
    marginTop: 4,
  },
  timelineCard: {
    flex: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    marginLeft: SPACING.sm,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineDate: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  timelinePurpose: {
    fontSize: SIZES.caption + 1,
    color: COLORS.text,
    marginTop: 6,
  },
  timelineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  timelineMeta: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    marginLeft: 4,
    flex: 1,
  },
  emptyCard: { alignItems: 'center', paddingVertical: SPACING.xl },
  emptyText: {
    fontSize: SIZES.body - 1,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
});
