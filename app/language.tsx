import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
   
  FlatList, 
  TouchableOpacity 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../src/shared/theme/theme';
import { Button, SearchBar } from '../src/shared/components/UIComponents';
import { useSettingsStore } from '../src/modules/settings/settingsStore';
import { useLanguagesQuery } from '../src/modules/advocate/advocateHooks';
import { Ionicons } from '@expo/vector-icons';

export default function LanguageScreen() {
  const { data: languages = [] } = useLanguagesQuery();
  const setLanguage = useSettingsStore(state => state.setLanguage);
  const currentLanguage = useSettingsStore(state => state.language);
  
  const [selected, setSelected] = useState<string>(currentLanguage || 'English');
  const [search, setSearch] = useState('');

  const filteredLanguages = languages.filter(lang => 
    lang.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    await setLanguage(selected);
    router.replace('/login');
  };

  const renderItem = ({ item }: { item: string }) => {
    const isSelected = item === selected;
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setSelected(item)}
        style={[
          styles.langCard,
          isSelected && styles.langCardSelected,
        ]}
      >
        <Text style={[styles.langText, isSelected && styles.langTextSelected]}>
          {item}
        </Text>
        {isSelected ? (
          <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
        ) : (
          <View style={styles.circleOutline} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Language</Text>
          <Text style={styles.subtitle}>Choose your preferred language for judicial and legal workflows.</Text>
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search language..."
          style={styles.searchBar}
        />

        <FlatList
          data={filteredLanguages}
          keyExtractor={(item) => item}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="alert-circle-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>Language not found</Text>
            </View>
          }
        />

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleSave}
            disabled={!selected}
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
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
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
  searchBar: {
    paddingHorizontal: 0,
    marginBottom: SPACING.lg,
  },
  listContainer: {
    paddingBottom: SPACING.xl,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 8,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  langCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.accent,
  },
  langText: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.text,
  },
  langTextSelected: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  circleOutline: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    fontSize: SIZES.body,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
  footer: {
    paddingVertical: SPACING.md,
  },
});
