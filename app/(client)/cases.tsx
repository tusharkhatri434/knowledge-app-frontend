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
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Card, Header, SearchBar } from '../../src/shared/components/UIComponents';
import { useCasesQuery } from '../../src/modules/case/caseHooks';
import { useAdvocatesQuery } from '../../src/modules/advocate/advocateHooks';
import { useAuthStore } from '../../src/modules/auth/authStore';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

export default function ClientCasesScreen() {
  const session = useAuthStore(state => state.session);
  const clientId = session?.profileId || 'cli-1';

  const [search, setSearch] = useState('');
  const { data: cases = [], isLoading } = useCasesQuery();
  const { data: advocates = [] } = useAdvocatesQuery();

  const clientCases = cases.filter(c =>
    c.clientId === clientId &&
    (c.stNumber.toLowerCase().includes(search.toLowerCase()) ||
     c.plaintiff.toLowerCase().includes(search.toLowerCase()) ||
     c.defendants.some((d: string) => d.toLowerCase().includes(search.toLowerCase())))
  );

  const counselName = (advocateId: string) => {
    const advocate = advocates.find(a => a.id === advocateId);
    return advocate ? advocate.name : 'Assigned Counsel';
  };

  const handleCasePress = (c: any) => {
    router.push({ pathname: '/(client)/case-detail', params: { id: c.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="My Case Ledger" />
      <View style={styles.container}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search by ST number, parties..."
          style={styles.searchBar}
        />

        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={clientCases}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
              <Card style={styles.caseCard} onPress={() => handleCasePress(item)}>
                <View style={styles.cardHeader}>
                  <Text style={styles.stNumber}>{item.stNumber}</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusBadgeText}>{item.status.toUpperCase()}</Text>
                  </View>
                </View>
                <Text style={styles.titleText}>{item.plaintiff} vs {item.defendants.join(', ')}</Text>
                
                <View style={styles.divider} />
                
                <View style={styles.infoRow}>
                  <Ionicons name="ribbon-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.infoText}>
                    Counsel: {counselName(item.advocateId)}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
                  <Text style={styles.infoText}>
                    Next Hearing: {dayjs(item.hearingDate).format('DD MMM YYYY')}
                  </Text>
                </View>
              </Card>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="folder-open-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>No linked case records found</Text>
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
  statusBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.success,
  },
  titleText: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
    opacity: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoText: {
    fontSize: SIZES.body - 2,
    color: COLORS.textMuted,
    marginLeft: 6,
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
