import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity,
  ActivityIndicator,
  Modal as RNModal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Card, Header, Toast } from '../../src/shared/components/UIComponents';
import { useCasesQuery } from '../../src/modules/case/caseHooks';
import { useTemplatesQuery, useAdvocatesQuery } from '../../src/modules/advocate/advocateHooks';
import { useAuthStore } from '../../src/modules/auth/authStore';
import { PdfGenerator } from '../../src/shared/utils/pdfGenerator';
import { Ionicons } from '@expo/vector-icons';

export default function ClientDocumentPreviewScreen() {
  const params = useLocalSearchParams();
  const templateId = params.templateId as string;
  const templateTitle = params.templateTitle as string;

  const session = useAuthStore(state => state.session);
  const clientId = session?.profileId || 'cli-1';

  const { data: cases = [], isLoading: casesLoading } = useCasesQuery();
  const { data: templates = [] } = useTemplatesQuery();
  const { data: advocates = [] } = useAdvocatesQuery();

  const counselName = (advocateId: string) => {
    const advocate = advocates.find(a => a.id === advocateId);
    return advocate ? advocate.name : 'Assigned Counsel';
  };

  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [compiledText, setCompiledText] = useState('');
  
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'danger' });

  const currentTemplate = templates.find(t => t.id === templateId);
  const clientCases = cases.filter(c => c.clientId === clientId);

  // Auto-select client case if only one exists
  useEffect(() => {
    if (clientCases.length > 0 && !selectedCase) {
      setSelectedCase(clientCases[0]);
    }
  }, [clientCases]);

  // Compile template whenever case changes
  useEffect(() => {
    if (currentTemplate && selectedCase) {
      const compiled = PdfGenerator.compileTemplate(
        currentTemplate.content,
        selectedCase,
        {
          visitorName: session?.name || 'Rohan Deshmukh',
        }
      );
      setCompiledText(compiled);
    }
  }, [selectedCase, currentTemplate, session]);

  const handleDownload = async () => {
    if (!selectedCase) {
      setToast({ visible: true, message: 'Please select an active case', type: 'danger' });
      return;
    }
    await PdfGenerator.downloadPdf(templateTitle, compiledText);
    setToast({ visible: true, message: 'Draft saved to Device Downloads!', type: 'success' });
  };

  const handlePrint = async () => {
    if (!selectedCase) {
      setToast({ visible: true, message: 'Please select an active case', type: 'danger' });
      return;
    }
    await PdfGenerator.printPdf(templateTitle, compiledText);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title={`Preview: ${templateTitle}`} onBackPress={() => router.back()} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        {/* Case selector for litigants */}
        <View style={styles.selectorSection}>
          <Text style={styles.label}>Case Reference</Text>
          <TouchableOpacity onPress={() => setShowCaseModal(true)} style={styles.dropdown}>
            <Ionicons name="briefcase-outline" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.dropdownText, !selectedCase && { color: COLORS.textMuted }]}>
              {selectedCase
                ? `${selectedCase.stNumber} - Counsel: ${counselName(selectedCase.advocateId)}`
                : 'Select Case Reference'}
            </Text>
            <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Document Sheet */}
        <View style={styles.previewSection}>
          <Text style={styles.label}>Official Compilation (Read-Only)</Text>
          <Card style={styles.parchmentCard}>
            {selectedCase ? (
              <Text style={styles.parchmentText}>{compiledText}</Text>
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>Select a case reference to load document details.</Text>
              </View>
            )}
          </Card>
        </View>

        {/* Litigant options */}
        {selectedCase && (
          <View style={styles.actionsRow}>
            <TouchableOpacity onPress={handleDownload} style={styles.actionButton}>
              <Ionicons name="download-outline" size={20} color={COLORS.primary} />
              <Text style={styles.actionButtonText}>Save PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handlePrint} style={styles.actionButton}>
              <Ionicons name="print-outline" size={20} color={COLORS.primary} />
              <Text style={styles.actionButtonText}>Print Document</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Case Selector Modal */}
      <RNModal visible={showCaseModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Case Reference</Text>
              <TouchableOpacity onPress={() => setShowCaseModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {casesLoading ? (
                <ActivityIndicator style={{ padding: 20 }} color={COLORS.primary} />
              ) : clientCases.length === 0 ? (
                <Text style={{ padding: 20, textAlign: 'center', color: COLORS.textMuted }}>No active cases linked to your profile.</Text>
              ) : (
                clientCases.map((c: any) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => {
                      setSelectedCase(c);
                      setShowCaseModal(false);
                    }}
                    style={styles.modalItem}
                  >
                    <Text style={styles.modalItemText}>{c.stNumber} - {c.plaintiff} vs {c.defendants[0]}</Text>
                    <Text style={styles.modalItemSubText}>Counsel: {counselName(c.advocateId)}</Text>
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
  previewSection: {
    flex: 1,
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
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
  },
  actionButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  actionButtonText: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
    marginTop: 4,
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
