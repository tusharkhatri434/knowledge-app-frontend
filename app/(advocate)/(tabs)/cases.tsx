import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,

  FlatList,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../../src/shared/theme/theme';
import { Card, Header, SearchBar } from '../../../src/shared/components/UIComponents';
import { useCasesQuery } from '../../../src/modules/case/caseHooks';
import { useAuthStore } from '../../../src/modules/auth/authStore';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

export default function AdvocateCasesScreen() {
  const session = useAuthStore(state => state.session);
  const advocateId = session?.profileId || 'adv-1';

  const [search, setSearch] = useState('');
  const { data: allCases = [], isLoading } = useCasesQuery();

  const filteredCases = allCases.filter(c =>
    c.advocateId === advocateId &&
    (c.stNumber.toLowerCase().includes(search.toLowerCase()) ||
    c.cnrNumber.toLowerCase().includes(search.toLowerCase()) ||
    c.plaintiff.toLowerCase().includes(search.toLowerCase()) ||
    c.defendants.some((d: string) => d.toLowerCase().includes(search.toLowerCase())))
  );

  const handleCasePress = (c: any) => {
    router.push({ pathname: '/(advocate)/case-detail', params: { id: c.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Judicial Case Records" />
      <View style={styles.container}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search ST, CNR, Plaintiff, Defendant..."
          style={styles.searchBar}
        />

        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={filteredCases}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
              <Card style={styles.caseCard} onPress={() => handleCasePress(item)}>
                <View style={styles.cardHeader}>
                  <Text style={styles.stNumber}>{item.stNumber}</Text>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>{item.status.toUpperCase()}</Text>
                  </View>
                </View>
                <Text style={styles.cnrText}>CNR: {item.cnrNumber}</Text>
                
                <View style={styles.divider} />
                
                <View style={styles.partiesRow}>
                  <Text style={styles.partyName} numberOfLines={1}>{item.plaintiff}</Text>
                  <Text style={styles.vsText}>VERSUS</Text>
                  <Text style={styles.partyName} numberOfLines={1}>{item.defendants.join(', ')}</Text>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.metaRow}>
                    <Ionicons name="home-outline" size={14} color={COLORS.textMuted} />
                    <Text style={styles.metaText} numberOfLines={1}>{item.court}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="calendar-outline" size={14} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>
                      {dayjs(item.hearingDate).format('DD MMM YYYY')}
                    </Text>
                  </View>
                </View>
              </Card>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="briefcase-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>No registered cases found</Text>
              </View>
            }
          />
        )}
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
    padding: SPACING.md,
  },
  searchBar: {
    paddingHorizontal: 0,
    marginBottom: SPACING.sm,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: SPACING.xl,
  },
  caseCard: {
    padding: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stNumber: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
  },
  activeBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  activeBadgeText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.success,
  },
  cnrText: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
    opacity: 0.5,
  },
  partiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  partyName: {
    fontSize: SIZES.body - 2,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
    flex: 0.45,
  },
  vsText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.textMuted,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 0.48,
  },
  metaText: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: SIZES.body - 1,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
});
