import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal as RNModal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../../src/shared/theme/theme';
import { Card, Avatar, Button, SearchBar, Chip, Header } from '../../../src/shared/components/UIComponents';
import { useAdvocateSearchQuery } from '../../../src/modules/advocate/advocateHooks';
import { useCourtsQuery } from '../../../src/modules/case/caseHooks';
import { useAdvocateStore } from '../../../src/modules/advocate/advocateStore';
import { Ionicons } from '@expo/vector-icons';

const AREAS = ['All', 'Criminal', 'Property', 'Family', 'Labour', 'Arbitration', 'Civil'];
const RATINGS = [4.5, 4.7, 4.8, 4.9];
const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu'];

export default function AdvocateDiscoveryScreen() {
  const params = useLocalSearchParams();
  const initialSearch = params.search as string || '';

  const { filters, setFilters, resetFilters } = useAdvocateStore();
  const { data: courts = [] } = useCourtsQuery();

  const [search, setSearch] = useState(initialSearch || filters.search || '');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [tempLang, setTempLang] = useState<string | undefined>(undefined);

  const activeFilters = {
    ...filters,
    search: search || undefined
  };

  const { data: advocates = [], isLoading } = useAdvocateSearchQuery(activeFilters);

  const handleWhatsApp = (name: string) => {
    Alert.alert('Redirecting to WhatsApp', `Opening secure WhatsApp chat with Adv. ${name}...`);
  };

  const handleConsultation = (name: string) => {
    Alert.alert(
      'Book Consultation',
      `Would you like to book a 30-minute legal consultation with Adv. ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm', 
          onPress: () => Alert.alert('Booking Confirmed', 'A calendar slot has been booked. You will receive an SMS link shortly.') 
        }
      ]
    );
  };

  const handleEmergencyConsult = () => {
    Alert.alert(
      'Emergency Instant Consultation',
      'Need legal assistance immediately? You will be connected to the next available verified on-duty advocate within 2 minutes.\n\nFee: ₹999 for 15 mins.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Connect Now', onPress: () => Alert.alert('Connecting...', 'Routing secure audio-video console...') }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Find an Advocate" />
      
      <View style={styles.container}>
        {/* Search & Filter Header */}
        <SearchBar
          value={search}
          onChangeText={(text) => {
            setSearch(text);
            setFilters({ search: text });
          }}
          placeholder="Search name, practice area..."
          onFilterPress={() => setShowFilterModal(true)}
          style={styles.searchBar}
        />

        {/* Emergency Consultation Banner */}
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={handleEmergencyConsult}
          style={styles.emergencyBanner}
        >
          <View style={styles.emergencyLeft}>
            <View style={styles.redPulse}>
              <Ionicons name="pulse" size={16} color={COLORS.white} />
            </View>
            <View style={styles.emergencyTextWrap}>
              <Text style={styles.emergencyTitle}>Instant Consultation Offer</Text>
              <Text style={styles.emergencySubtitle}>Connect with an on-duty lawyer in 2 minutes</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>

        {/* Active Filters Row */}
        {(filters.court || filters.practiceArea || filters.rating || tempLang) && (
          <View style={styles.activeFiltersRow}>
            <Text style={styles.activeFiltersTitle}>Active Filters:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {filters.practiceArea && (
                <Chip 
                  label={filters.practiceArea} 
                  selected 
                  onPress={() => setFilters({ practiceArea: undefined })} 
                />
              )}
              {filters.court && (
                <Chip 
                  label={filters.court.split(',')[0]} 
                  selected 
                  onPress={() => setFilters({ court: undefined })} 
                />
              )}
              {filters.rating && (
                <Chip 
                  label={`★ ${filters.rating}+`} 
                  selected 
                  onPress={() => setFilters({ rating: undefined })} 
                />
              )}
              {tempLang && (
                <Chip 
                  label={tempLang} 
                  selected 
                  onPress={() => setTempLang(undefined)} 
                />
              )}
              <TouchableOpacity onPress={() => { resetFilters(); setTempLang(undefined); }} style={styles.clearAllBtn}>
                <Text style={styles.clearAllBtnText}>Clear All</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}

        {/* Advocate List */}
        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={advocates}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
              <Card style={styles.advocateCard}>
                <View style={styles.cardHeader}>
                  <Avatar name={item.name} photoUrl={item.photo} size={60} />
                  <View style={styles.headerDetails}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.subMeta}>COP: {item.copNumber}</Text>
                    <Text style={styles.subMeta}>{item.court}</Text>
                    <View style={styles.ratingRow}>
                      <Ionicons name="star" size={14} color="#F59E0B" />
                      <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                      <Text style={styles.expText}>({item.experience} Years Exp)</Text>
                    </View>
                  </View>
                </View>

                {/* Practice Area Specialization and Tags */}
                <View style={styles.areasRow}>
                  {item.practiceAreas.map((area: string) => (
                    <View key={area} style={styles.areaBadge}>
                      <Text style={styles.areaBadgeText}>{area}</Text>
                    </View>
                  ))}
                  <View style={[styles.areaBadge, { backgroundColor: '#F3F4F6' }]}>
                    <Text style={[styles.areaBadgeText, { color: COLORS.textMuted }]}>Language: English</Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                  <Button
                    title="Book Consultation"
                    onPress={() => handleConsultation(item.name)}
                    style={{ flex: 1.2, height: 38 }}
                  />
                  <Button
                    title="WhatsApp"
                    onPress={() => handleWhatsApp(item.name)}
                    variant="secondary"
                    icon="logo-whatsapp"
                    style={{ flex: 0.8, marginLeft: SPACING.sm, height: 38 }}
                    textStyle={{ fontSize: 13 }}
                  />
                </View>
              </Card>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>No matching advocates found</Text>
              </View>
            }
          />
        )}
      </View>

      {/* Filter Modal */}
      <RNModal visible={showFilterModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Refine Discovery</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              {/* Practice Area Filter */}
              <Text style={styles.filterSectionLabel}>Categories / Specialization</Text>
              <View style={styles.filterGroup}>
                {AREAS.map(area => (
                  <Chip
                    key={area}
                    label={area}
                    selected={filters.practiceArea === (area === 'All' ? undefined : area) || (area === 'All' && !filters.practiceArea)}
                    onPress={() => setFilters({ practiceArea: area === 'All' ? undefined : area })}
                  />
                ))}
              </View>

              {/* Court jurisdiction Selector */}
              <Text style={styles.filterSectionLabel}>Court Affiliation</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACING.md }}>
                {courts.map((ct: string) => (
                  <Chip
                    key={ct}
                    label={ct.split(',')[0]}
                    selected={filters.court === ct}
                    onPress={() => setFilters({ court: filters.court === ct ? undefined : ct })}
                  />
                ))}
              </ScrollView>

              {/* Language Selector */}
              <Text style={styles.filterSectionLabel}>Language</Text>
              <View style={styles.filterGroup}>
                {LANGUAGES.map(lang => (
                  <Chip
                    key={lang}
                    label={lang}
                    selected={tempLang === lang}
                    onPress={() => setTempLang(tempLang === lang ? undefined : lang)}
                  />
                ))}
              </View>

              {/* Rating selection */}
              <Text style={styles.filterSectionLabel}>Minimum Rating</Text>
              <View style={styles.filterGroup}>
                {RATINGS.map(rate => (
                  <Chip
                    key={rate}
                    label={`★ ${rate}+`}
                    selected={filters.rating === rate}
                    onPress={() => setFilters({ rating: filters.rating === rate ? undefined : rate })}
                  />
                ))}
              </View>

              <Button
                title="Apply Filters"
                onPress={() => setShowFilterModal(false)}
                style={{ marginTop: SPACING.lg }}
              />
            </ScrollView>
          </View>
        </View>
      </RNModal>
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
  emergencyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.secondary,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
  },
  emergencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  redPulse: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DC2626', // Red Warning
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  emergencyTextWrap: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: SIZES.body - 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.white,
  },
  emergencySubtitle: {
    fontSize: 9,
    color: COLORS.white,
    opacity: 0.85,
    marginTop: 2,
  },
  activeFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  activeFiltersTitle: {
    fontSize: SIZES.caption,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.textMuted,
    marginRight: SPACING.xs,
  },
  clearAllBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  clearAllBtnText: {
    color: COLORS.danger,
    fontSize: SIZES.caption,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: SPACING.xl,
  },
  advocateCard: {
    padding: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerDetails: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  name: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  subMeta: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginLeft: 4,
  },
  expText: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs,
  },
  areasRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  areaBadge: {
    backgroundColor: '#FFEFE5',
    borderRadius: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: 6,
    marginBottom: 6,
  },
  areaBadgeText: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: SPACING.md,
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
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: SIZES.h3,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  modalBody: {
    padding: SPACING.lg,
  },
  filterSectionLabel: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  filterGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.md,
  },
});
