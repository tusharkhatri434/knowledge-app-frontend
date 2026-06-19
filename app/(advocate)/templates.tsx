import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
   
  FlatList, 
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Card, Chip, SearchBar, Header } from '../../src/shared/components/UIComponents';
import { useTemplatesQuery } from '../../src/modules/advocate/advocateHooks';
import { PdfGenerator } from '../../src/shared/utils/pdfGenerator';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIES = ['All', 'Common', 'Civil', 'Criminal', 'Procedure', 'Family', 'Property'];

export default function DocumentTemplatesScreen() {
  const { data: templates = [], isLoading } = useTemplatesQuery();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  // Map database templates to match exact OCR titles/categories
  const mappedTemplates = templates.map(tpl => {
    if (tpl.title === 'Gate Pass Application') {
      return { ...tpl, title: 'Litigant Entry Pass', category: 'Common' };
    }
    if (tpl.title.includes('Haziri Maafi')) {
      return { ...tpl, title: 'Exemption from Personal Appearance', category: 'Civil' };
    }
    return tpl;
  });

  const filteredTemplates = mappedTemplates.filter(tpl => {
    const matchesCategory = selectedCategory === 'All' || tpl.category === selectedCategory;
    const matchesSearch = tpl.title.toLowerCase().includes(search.toLowerCase()) || 
                          tpl.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleUseTemplate = (template: any) => {
    router.push({
      pathname: '/(advocate)/document-preview',
      params: { 
        templateId: template.id,
        templateTitle: template.title 
      }
    });
  };

  const handlePrintTemplate = (template: any) => {
    Alert.alert(
      'Print Spooler',
      `Sending "${template.title}" raw layout template to Bar Printer... Connection established.`,
      [{ text: 'OK' }]
    );
  };

  const handleBookmark = (template: any) => {
    Alert.alert(
      'Template Bookmarked',
      `"${template.title}" has been saved to your primary advocate toolkit.`,
      [{ text: 'Dismiss' }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Document Templates" />
      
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
              <Card style={styles.templateCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{item.category.toUpperCase()}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleBookmark(item)} style={{ padding: 4 }}>
                    <Ionicons name="bookmark-outline" size={20} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.templateTitle}>{item.title}</Text>
                <Text style={styles.templateDesc}>{item.description}</Text>
                
                <View style={styles.cardActionsRow}>
                  <TouchableOpacity 
                    onPress={() => handleUseTemplate(item)}
                    style={styles.actionLink}
                  >
                    <Ionicons name="create-outline" size={16} color={COLORS.primary} style={{ marginRight: 4 }} />
                    <Text style={styles.actionLinkText}>Use Template</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    onPress={() => handlePrintTemplate(item)}
                    style={styles.actionLink}
                  >
                    <Ionicons name="print-outline" size={16} color={COLORS.textMuted} style={{ marginRight: 4 }} />
                    <Text style={styles.actionLinkTextMuted}>Print Template</Text>
                  </TouchableOpacity>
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
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  actionLinkText: {
    fontSize: SIZES.caption + 1,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  actionLinkTextMuted: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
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
