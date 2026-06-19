import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Button, Input, Card, Chip, Header, Toast } from '../../src/shared/components/UIComponents';
import { useAuthStore } from '../../src/modules/auth/authStore';
import { useCaseStore } from '../../src/modules/case/caseStore';
import { useCreateCaseMutation, useCourtsQuery } from '../../src/modules/case/caseHooks';
import { Ionicons } from '@expo/vector-icons';
import { Modal as RNModal } from 'react-native';

const STANDARD_ACTS = [
  'BNS', 'BNSS', 'BSA', 'CPC 1908', 'Contract Act 1872', 
  'Specific Relief Act', 'TPA 1882', 'Advocate Act 1961', 
  'Arbitration Act 1996', 'CPA 2019', 'Environment Act 1986'
];

// Zod Schema
const caseSchema = z.object({
  stNumber: z.string().min(2, 'ST Number is required'),
  cnrNumber: z.string().length(16, 'CNR Number must be exactly 16 characters'),
  court: z.string().min(1, 'Court jurisdiction is required'),
  policeStation: z.string().min(3, 'Police Station is required'),
  acts: z.array(z.string()).min(1, 'Select at least one Legal Act'),
  relevantSections: z.string().min(1, 'Relevant sections are required (e.g. Sec 302, 34)'),
  customAct: z.string().optional(),
  plaintiff: z.string().min(3, 'Plaintiff/Petitioner name is required'),
  defendants: z.array(z.string().min(2, 'Defendant name must be at least 2 chars'))
    .min(1, 'At least one Defendant is required')
    .max(8, 'Maximum limit is 8 defendants'),
  hearingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  smsNumber: z.string().length(10, 'SMS notification number must be 10 digits'),
});

type CaseFormValues = z.infer<typeof caseSchema>;

export default function AddCaseScreen() {
  const session = useAuthStore(state => state.session);
  // Read draft once for form initialization — do NOT subscribe to avoid re-render loop
  const initialDraft = useCaseStore.getState().draft;
  const tempLinkedClientName = useCaseStore(state => state.tempLinkedClientName);
  const clientId = useCaseStore(state => state.draft.clientId);
  const updateDraft = useCaseStore(state => state.updateDraft);
  const resetDraft = useCaseStore(state => state.resetDraft);
  const { data: courts = [], isLoading: courtsLoading } = useCourtsQuery();
  const createMutation = useCreateCaseMutation();

  const [showCourtModal, setShowCourtModal] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'danger' });

  // Form setup
  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<CaseFormValues>({
    defaultValues: {
      stNumber: initialDraft.stNumber,
      cnrNumber: initialDraft.cnrNumber,
      court: initialDraft.court,
      policeStation: initialDraft.policeStation,
      acts: initialDraft.acts,
      relevantSections: '',
      customAct: '',
      plaintiff: initialDraft.plaintiff,
      defendants: initialDraft.defendants.length > 0 ? initialDraft.defendants : [''],
      hearingDate: initialDraft.hearingDate,
      smsNumber: initialDraft.smsNumber,
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'defendants' as never
  });

  // Sync form to draft store so values survive navigation to assign-client
  // Only primitive selector on clientId above prevents re-render loops
  const formValues = watch();
  useEffect(() => {
    updateDraft({
      stNumber: formValues.stNumber || '',
      cnrNumber: formValues.cnrNumber || '',
      court: formValues.court || '',
      policeStation: formValues.policeStation || '',
      acts: formValues.acts || [],
      plaintiff: formValues.plaintiff || '',
      defendants: formValues.defendants || [''],
      hearingDate: formValues.hearingDate || '',
      smsNumber: formValues.smsNumber || '',
    });
  }, [
    formValues.stNumber, formValues.cnrNumber, formValues.court,
    formValues.policeStation, formValues.plaintiff, formValues.hearingDate,
    formValues.smsNumber,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(formValues.acts), JSON.stringify(formValues.defendants),
  ]);

  const handleLinkClient = () => {
    router.push('/(advocate)/assign-client');
  };

  const handleCancel = () => {
    resetDraft();
    router.back();
  };

  const onSubmit = async (data: CaseFormValues) => {
    try {
      const result = await createMutation.mutateAsync({
        stNumber: data.stNumber,
        cnrNumber: data.cnrNumber,
        court: data.court,
        policeStation: data.policeStation,
        acts: data.customAct ? [...data.acts, data.customAct] : data.acts,
        plaintiff: data.plaintiff,
        defendants: data.defendants,
        hearingDate: data.hearingDate,
        smsNumber: data.smsNumber,
        clientId: clientId,
        advocateId: session?.userId || 'adv-1',
      });
      
      resetDraft();
      
      // Navigate to Success screen
      router.replace({
        pathname: '/(advocate)/case-success',
        params: {
          caseNumber: result.stNumber,
          clientName: tempLinkedClientName || 'Not Linked',
          hearingDate: result.hearingDate,
        }
      });
    } catch (err: any) {
      setToast({ visible: true, message: err.message || 'Failed to create case', type: 'danger' });
    }
  };

  const handleToggleAct = (act: string, currentActs: string[]) => {
    if (currentActs.includes(act)) {
      setValue('acts', currentActs.filter(a => a !== act), { shouldValidate: true });
    } else {
      setValue('acts', [...currentActs, act], { shouldValidate: true });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Case Registration" onBackPress={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        {/* Case Identity */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Case Identity</Text>
          <Controller
            control={control}
            name="stNumber"
            rules={{ required: 'ST Number is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="ST Number (State / Suit Number)"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. ST/450/2024"
                icon="document-text-outline"
                error={errors.stNumber?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="cnrNumber"
            rules={{ required: 'CNR Number is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="CNR Number (16-Character Unique ID)"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. MHCB010023452024"
                icon="qr-code-outline"
                error={errors.cnrNumber?.message}
              />
            )}
          />
        </View>

        {/* Jurisdiction */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Jurisdiction</Text>
          
          <Controller
            control={control}
            name="court"
            rules={{ required: 'Court is required' }}
            render={({ field: { value } }) => (
              <View style={styles.dropdownContainer}>
                <Text style={styles.dropdownLabel}>Court Authority</Text>
                <TouchableOpacity 
                  onPress={() => setShowCourtModal(true)} 
                  style={[styles.dropdownTrigger, !!errors.court && styles.dropdownTriggerError]}
                >
                  <Ionicons name="home-outline" size={20} color={COLORS.textMuted} style={{ marginRight: 8 }} />
                  <Text style={[styles.dropdownValue, !value && { color: COLORS.textMuted }]}>
                    {value || 'Select Court Jurisdiction'}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
                {errors.court && <Text style={styles.dropdownErrorText}>{errors.court.message}</Text>}
              </View>
            )}
          />

          <Controller
            control={control}
            name="policeStation"
            rules={{ required: 'Police Station is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Police Station Jurisdiction"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Connaught Place PS"
                icon="shield-outline"
                error={errors.policeStation?.message}
              />
            )}
          />
        </View>

        {/* Legal Basis (Acts) */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Legal Basis (Acts)</Text>
          <Controller
            control={control}
            name="acts"
            render={({ field: { value = [] } }) => (
              <View>
                <View style={styles.chipsContainer}>
                  {STANDARD_ACTS.map((act) => {
                    const isSelected = value.includes(act);
                    return (
                      <Chip
                        key={act}
                        label={act}
                        selected={isSelected}
                        onPress={() => handleToggleAct(act, value)}
                      />
                    );
                  })}
                </View>
                {errors.acts && <Text style={styles.errorText}>{errors.acts.message}</Text>}
              </View>
            )}
          />

          <Controller
            control={control}
            name="relevantSections"
            rules={{ required: 'Relevant sections are required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Relevant Sections"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Section 302, 34"
                icon="bookmark-outline"
                error={errors.relevantSections?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="customAct"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Custom Act Entry (If not listed above)"
                value={value || ''}
                onChangeText={onChange}
                placeholder="e.g. Motor Vehicles Act 1988"
                icon="add-circle-outline"
                error={errors.customAct?.message}
              />
            )}
          />
        </View>

        {/* Parties */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Parties Involved</Text>
          <Controller
            control={control}
            name="plaintiff"
            rules={{ required: 'Plaintiff is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Plaintiff / Petitioner"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. State of Maharashtra"
                icon="person-outline"
                error={errors.plaintiff?.message}
              />
            )}
          />

          <Text style={styles.fieldGroupLabel}>Defendants (Dynamic - Max 8)</Text>
          {fields.map((field, index) => (
            <View key={field.id} style={styles.defendantRow}>
              <Controller
                control={control}
                name={`defendants.${index}` as any}
                rules={{ required: 'Defendant name is required' }}
                render={({ field: { onChange, value } }) => (
                  <View style={{ flex: 1 }}>
                    <Input
                      value={value as string}
                      onChangeText={onChange}
                      placeholder={`Defendant #${index + 1}`}
                      icon="person-remove-outline"
                      // @ts-ignore
                      error={errors.defendants?.[index]?.message}
                    />
                  </View>
                )}
              />
              {fields.length > 1 && (
                <TouchableOpacity onPress={() => remove(index)} style={styles.removeBtn}>
                  <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              )}
            </View>
          ))}
          {fields.length < 8 && (
            <Button
              title="Add Defendant"
              onPress={() => append('')}
              variant="secondary"
              icon="add"
              style={styles.addFieldBtn}
            />
          )}
          {errors.defendants && <Text style={styles.errorText}>{errors.defendants.message}</Text>}
        </View>

        {/* Link Client */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Client Relationship</Text>
          <Card style={styles.linkClientCard}>
            <View style={styles.clientInfoSection}>
              <Ionicons name="person-circle-outline" size={32} color={COLORS.primary} />
              <View style={styles.clientInfoText}>
                <Text style={styles.clientCardLabel}>Assigned Client</Text>
                <Text style={styles.clientCardValue}>
                  {tempLinkedClientName || 'No Client Linked Yet'}
                </Text>
              </View>
            </View>
            <Button
              title={clientId ? 'Change Client' : 'Link Client'}
              onPress={handleLinkClient}
              variant="secondary"
              style={{ height: 38 }}
            />
          </Card>
        </View>

        {/* Scheduling */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Scheduling & Notifications</Text>
          <Controller
            control={control}
            name="hearingDate"
            rules={{ required: 'Hearing Date is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Next Hearing Date (YYYY-MM-DD)"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. 2026-06-15"
                icon="calendar-outline"
                error={errors.hearingDate?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="smsNumber"
            rules={{
              required: 'SMS contact is required',
              validate: (val) => /^\d{10}$/.test(val) || 'Number must be a 10 digit mobile',
            }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="SMS Alert Number (Litigant notifications)"
                value={value}
                onChangeText={(t) => onChange(t.replace(/[^0-9]/g, ''))}
                placeholder="e.g. 9876543210"
                keyboardType="phone-pad"
                icon="mail-unread-outline"
                maxLength={10}
                error={errors.smsNumber?.message}
              />
            )}
          />
        </View>

        {/* Action button */}
        <View style={styles.submitSection}>
          <Button
            title="Save Case"
            onPress={handleSubmit(onSubmit)}
            loading={createMutation.isPending}
          />
          <Button
            title="Cancel"
            onPress={handleCancel}
            variant="ghost"
            style={{ marginTop: SPACING.sm }}
          />
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

      {/* Court Selection Modal */}
      <RNModal visible={showCourtModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Court Authority</Text>
              <TouchableOpacity onPress={() => setShowCourtModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {courtsLoading ? (
                <ActivityIndicator style={{ padding: 20 }} color={COLORS.primary} />
              ) : (
                courts.map((ct: string) => (
                  <TouchableOpacity
                    key={ct}
                    onPress={() => {
                      setValue('court', ct, { shouldValidate: true });
                      setShowCourtModal(false);
                    }}
                    style={styles.modalItem}
                  >
                    <Text style={styles.modalItemText}>{ct}</Text>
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
    paddingVertical: SPACING.md,
  },
  section: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeader: {
    fontSize: SIZES.h3,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: SIZES.caption,
    marginTop: 4,
  },
  fieldGroupLabel: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  defendantRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeBtn: {
    padding: SPACING.sm,
    marginLeft: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  addFieldBtn: {
    height: 38,
    marginTop: SPACING.xs,
  },
  linkClientCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    marginBottom: 0,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.accent,
  },
  clientInfoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  clientInfoText: {
    marginLeft: SPACING.sm,
  },
  clientCardLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  clientCardValue: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  submitSection: {
    padding: SPACING.lg,
    paddingBottom: 40,
  },
  dropdownContainer: {
    marginBottom: SPACING.lg,
  },
  dropdownLabel: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.sm,
  },
  dropdownTriggerError: {
    borderColor: COLORS.danger,
  },
  dropdownValue: {
    flex: 1,
    fontSize: SIZES.body,
    color: COLORS.text,
  },
  dropdownErrorText: {
    fontSize: SIZES.caption,
    color: COLORS.danger,
    marginTop: SPACING.xs,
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
    color: COLORS.text,
  },
});
