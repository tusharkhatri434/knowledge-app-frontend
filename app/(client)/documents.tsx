import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
   
  FlatList, 
  TouchableOpacity,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Card, Chip, SearchBar, Header } from '../../src/shared/components/UIComponents';
import { useTemplatesQuery } from '../../src/modules/advocate/advocateHooks';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIES = ['All', 'Civil', 'Criminal', 'Procedure', 'Family', 'Property'];

export default function ClientDocumentsScreen() {
  const { data: templates = [], isLoading } = useTemplatesQuery();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filteredTemplates = templates.filter(tpl => {
    const matchesCategory = selectedCategory === 'All' || tpl.category === selectedCategory;
    const matchesSearch = tpl.title.toLowerCase().includes(search.toLowerCase()) || 
                          tpl.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSelectTemplate = (template: any) => {
    router.push({
      pathname: '/(client)/document-preview',
      params: { 
        templateId: template.id,
        templateTitle: template.title 
      }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Legal Guides & Document Templates" />
      
      <View style={styles.container}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search templates..."
          style={styles.searchBar}
        />

        <View style={styles.categoriesWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
            {CATEGORIES.map(cat => (
              <Chip
                key={cat}
                label={cat}
                selected={selectedCategory === cat}
                onPress={() => setSelectedCategory(cat)}
                style={styles.categoryChip}
              />
            ))}
          </ScrollView>
        </View>

        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={filteredTemplates}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
              <Card style={styles.templateCard} onPress={() => handleSelectTemplate(item)}>
                <View style={styles.cardHeader}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{item.category.toUpperCase()}</Text>
                  </View>
                  <Ionicons name="document-text-outline" size={20} color={COLORS.primary} />
                </View>
                <Text style={styles.templateTitle}>{item.title}</Text>
                <Text style={styles.templateDesc}>{item.description}</Text>
                
                <View style={styles.cardFooter}>
                  <Text style={styles.fieldsCount}>
                    Verify requirements for your Case
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
                </View>
              </Card>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>No templates found</Text>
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
  categoriesWrapper: {
    marginBottom: SPACING.md,
  },
  categoriesScroll: {
    paddingVertical: 4,
  },
  categoryChip: {
    marginRight: SPACING.xs,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: SPACING.xl,
  },
  templateCard: {
    padding: SPACING.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  categoryBadge: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.textMuted,
  },
  templateTitle: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  templateDesc: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    opacity: 0.8,
  },
  fieldsCount: {
    fontSize: SIZES.caption,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.medium as any,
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
});
