import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  Modal as RNModal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Button, Card, Header, Toast } from '../../src/shared/components/UIComponents';
import { useCasesQuery } from '../../src/modules/case/caseHooks';
import { useTemplatesQuery } from '../../src/modules/advocate/advocateHooks';
import { PdfGenerator } from '../../src/shared/utils/pdfGenerator';
import { Ionicons } from '@expo/vector-icons';

export default function DocumentPreviewScreen() {
  const params = useLocalSearchParams();
  const templateId = params.templateId as string;
  const templateTitle = params.templateTitle as string;

  const { data: cases = [], isLoading: casesLoading } = useCasesQuery();
  const { data: templates = [] } = useTemplatesQuery();

  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [compiledText, setCompiledText] = useState('');
  const [customFields, setCustomFields] = useState<Record<string, string>>({
    exemptionReason: 'medical illness and doctor advised rest',
    amount: '500',
    visitorName: 'Rohan Deshmukh',
    age: '34',
    address: 'Marine Drive, Mumbai'
  });

  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'danger' });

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

  const currentTemplate = mappedTemplates.find(t => t.id === templateId || t.title === templateTitle);

  // Compile template whenever case or custom fields changes
  useEffect(() => {
    if (currentTemplate) {
      const compiled = PdfGenerator.compileTemplate(
        currentTemplate.content,
        selectedCase,
        customFields
      );
      setCompiledText(compiled);
    }
  }, [selectedCase, currentTemplate, customFields]);

  const handleDownload = async () => {
    if (!selectedCase) {
      setToast({ visible: true, message: 'Please select a case first', type: 'danger' });
      return;
    }
    await PdfGenerator.downloadPdf(templateTitle || 'Document', compiledText);
    setToast({ visible: true, message: 'PDF Saved Successfully!', type: 'success' });
  };

  const handlePrint = async () => {
    if (!selectedCase) {
      setToast({ visible: true, message: 'Please select a case first', type: 'danger' });
      return;
    }
    await PdfGenerator.printPdf(templateTitle || 'Document', compiledText);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title={`Preview: ${templateTitle}`} onBackPress={() => router.back()} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        
        {/* Case Selector */}
        <View style={styles.selectorSection}>
          <Text style={styles.label}>Bind Case Data</Text>
          <TouchableOpacity onPress={() => setShowCaseModal(true)} style={styles.dropdown}>
            <Ionicons name="briefcase-outline" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.dropdownText, !selectedCase && { color: COLORS.textMuted }]}>
              {selectedCase 
                ? `${selectedCase.stNumber} - ${selectedCase.plaintiff} vs ${selectedCase.defendants[0]}` 
                : 'Select Case to Compile Fields'}
            </Text>
            <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Custom Input Fields */}
        {selectedCase && currentTemplate && currentTemplate.fields.some((f: string) => ['Exemption Reason', 'Amount', 'Visitor Name'].includes(f)) && (
          <View style={styles.customFieldsSection}>
            <Text style={styles.label}>Template Parameters</Text>
            {currentTemplate.fields.includes('Exemption Reason') && (
              <TextInput
                style={styles.customInput}
                value={customFields.exemptionReason}
                onChangeText={(text) => setCustomFields(prev => ({ ...prev, exemptionReason: text }))}
                placeholder="Exemption Reason"
              />
            )}
            {currentTemplate.fields.includes('Amount') && (
              <TextInput
                style={styles.customInput}
                value={customFields.amount}
                onChangeText={(text) => setCustomFields(prev => ({ ...prev, amount: text }))}
                placeholder="PF Amount"
                keyboardType="numeric"
              />
            )}
            {currentTemplate.fields.includes('Visitor Name') && (
              <TextInput
                style={styles.customInput}
                value={customFields.visitorName}
                onChangeText={(text) => setCustomFields(prev => ({ ...prev, visitorName: text }))}
                placeholder="Visitor Name"
              />
            )}
          </View>
        )}

        {/* Ready to Print Validation Card */}
        {selectedCase && (
          <Card style={styles.validationCard}>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.success} style={{ marginRight: 8 }} />
            <View>
              <Text style={styles.validationTitle}>Validation Status</Text>
              <Text style={styles.validationSubtitle}>Ready to Print</Text>
            </View>
          </Card>
        )}

        {/* Document Preview Sheet */}
        <View style={styles.previewSection}>
          <Text style={styles.label}>Judicial Draft Preview</Text>
          <Card style={styles.parchmentCard}>
            {selectedCase ? (
              isEditing ? (
                <TextInput
                  multiline
                  style={styles.editorText}
                  value={compiledText}
                  onChangeText={setCompiledText}
                />
              ) : (
                <Text style={styles.parchmentText}>{compiledText}</Text>
              )
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>Select a case above to preview compiled document layout.</Text>
              </View>
            )}
          </Card>
        </View>

        {/* Printing Guide Card */}
        {selectedCase && (
          <Card style={styles.guideCard}>
            <Ionicons name="print-outline" size={22} color={COLORS.primary} style={{ marginRight: 8 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.guideCardTitle}>Printing Guide</Text>
              <Text style={styles.guideCardBullet}>• Use A4 paper for court submittals</Text>
              <Text style={styles.guideCardBullet}>• Sign in blue ink after printing</Text>
              <Text style={styles.guideCardBullet}>• Carry two copies to court</Text>
            </View>
          </Card>
        )}

        {/* Bottom Actions Bar */}
        {selectedCase && (
          <View style={styles.actionsRow}>
            <TouchableOpacity 
              onPress={() => setIsEditing(!isEditing)} 
              style={[styles.actionButton, isEditing && styles.actionButtonActive]}
            >
              <Ionicons name={isEditing ? "eye-outline" : "create-outline"} size={20} color={isEditing ? COLORS.primary : COLORS.text} />
              <Text style={styles.actionButtonText}>{isEditing ? "Preview" : "Edit Details"}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleDownload} style={styles.actionButton}>
              <Ionicons name="download-outline" size={20} color={COLORS.text} />
              <Text style={styles.actionButtonText}>Download PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handlePrint} style={styles.actionButton}>
              <Ionicons name="print-outline" size={20} color={COLORS.text} />
              <Text style={styles.actionButtonText}>Print Document</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Case Selection Modal */}
      <RNModal visible={showCaseModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Case Binding</Text>
              <TouchableOpacity onPress={() => setShowCaseModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {casesLoading ? (
                <ActivityIndicator style={{ padding: 20 }} color={COLORS.primary} />
              ) : (
                cases.map((c: any) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => {
                      setSelectedCase(c);
                      setShowCaseModal(false);
                    }}
                    style={styles.modalItem}
                  >
                    <Text style={styles.modalItemText}>{c.stNumber} - {c.plaintiff} vs {c.defendants[0]}</Text>
                    <Text style={styles.modalItemSubText}>{c.court}</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </RNModal>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onDismiss={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    padding: SPACING.lg,
  },
  selectorSection: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.sm,
  },
  dropdownText: {
    flex: 1,
    fontSize: SIZES.body - 1,
    color: COLORS.text,
  },
  customFieldsSection: {
    marginBottom: SPACING.lg,
  },
  customInput: {
    height: 40,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: SPACING.sm,
    fontSize: SIZES.body - 1,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  // validation card
  validationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderColor: '#A7F3D0',
    borderWidth: 1.5,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  validationTitle: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: '#065F46',
  },
  validationSubtitle: {
    fontSize: SIZES.body - 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.success,
  },
  previewSection: {
    flex: 1,
    marginBottom: SPACING.md,
  },
  parchmentCard: {
    backgroundColor: '#FAF7F0',
    borderWidth: 1.5,
    borderColor: '#E8DFCA',
    borderRadius: 4,
    minHeight: 320,
    padding: SPACING.lg,
  },
  parchmentText: {
    fontSize: SIZES.body - 2,
    color: '#382A1B',
    lineHeight: 22,
    fontFamily: Platform.select({ ios: 'CourierNewPSMT', android: 'monospace', default: 'monospace' }),
  },
  editorText: {
    flex: 1,
    fontSize: SIZES.body - 2,
    color: '#382A1B',
    lineHeight: 22,
    fontFamily: Platform.select({ ios: 'CourierNewPSMT', android: 'monospace', default: 'monospace' }),
    textAlignVertical: 'top',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: SIZES.body - 1,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 20,
  },
  // Guide Card
  guideCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F3F4F6',
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  guideCardTitle: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginBottom: 4,
  },
  guideCardBullet: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  actionButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  actionButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.accent,
  },
  actionButtonText: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginTop: 4,
    textAlign: 'center',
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
  modalItem: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  modalItemText: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
  },
  modalItemSubText: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
