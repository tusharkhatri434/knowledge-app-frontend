import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal as RNModal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../src/shared/theme/theme';
import { Button, Input, Avatar, Toast, Card } from '../src/shared/components/UIComponents';
import { useAuthStore } from '../src/modules/auth/authStore';
import { useRegisterAdvocateMutation } from '../src/modules/advocate/advocateHooks';
import { useCourtsQuery } from '../src/modules/case/caseHooks';
import { Ionicons } from '@expo/vector-icons';

// Form Validation Schema
const registerSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  registrationNumber: z.string().min(5, 'Valid Registration Number is required'),
  copNumber: z.string().optional(),
  barAssociation: z.string().min(5, 'Bar Association name is required'),
  court: z.string().min(1, 'Please select primary Court jurisdiction'),
  location: z.string().min(3, 'City/Location is required'),
  practiceAreas: z.string().min(3, 'Practice Areas (comma separated) are required'),
  consent: z.boolean().refine(val => val === true, 'Acceptance of Terms of Professional Conduct is required'),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterAdvocateScreen() {
  const session = useAuthStore(state => state.session);
  const completeRegistration = useAuthStore(state => state.completeRegistration);
  const authLoading = useAuthStore(state => state.isLoading);
  
  const { data: courts = [], isLoading: courtsLoading } = useCourtsQuery();
  const registerMutation = useRegisterAdvocateMutation();
  
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [showCourtModal, setShowCourtModal] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'danger' });

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<RegisterForm>({
    defaultValues: {
      name: '',
      registrationNumber: '',
      copNumber: '',
      barAssociation: '',
      court: '',
      location: '',
      practiceAreas: '',
      consent: false,
    }
  });

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      setToast({ visible: true, message: 'Permission to access gallery is required!', type: 'danger' });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  const onSubmit = async (data: RegisterForm) => {
    try {
      const practiceAreasList = data.practiceAreas.split(',').map(s => s.trim()).filter(Boolean);
      
      // Register via mutation (updates mock JSON database)
      const savedAdvocate = await registerMutation.mutateAsync({
        name: data.name,
        photo: photo || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
        mobile: session?.mobile || '1234500000',
        registrationNumber: data.registrationNumber,
        copNumber: data.copNumber || 'COP-NOTPROVIDED',
        barAssociation: data.barAssociation,
        court: data.court,
        practiceAreas: practiceAreasList,
        location: data.location,
      });

      // Store the advocate's mock DB id in the session so all screens can use it
      await completeRegistration(data.name, savedAdvocate.id);
      
      setToast({ visible: true, message: 'Advocate Profile Registered!', type: 'success' });
      
      setTimeout(() => {
        router.replace('/(advocate)/(tabs)/dashboard');
      }, 1000);
    } catch (err: any) {
      setToast({ visible: true, message: err.message || 'Registration failed', type: 'danger' });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        
        {/* Hero Header Section */}
        <View style={styles.heroSection}>
          <Text style={styles.title}>Advocate Registration</Text>
          <Text style={styles.subtitle}>
            Register your practice on the secure national legal database.
          </Text>
        </View>

        {/* Benefits Section */}
        <View style={styles.benefitsRow}>
          <Card style={styles.benefitCard}>
            <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.primary} style={{ marginBottom: 4 }} />
            <Text style={styles.benefitTitle}>Institutional Trust</Text>
            <Text style={styles.benefitDesc}>Verified credentials for official court records.</Text>
          </Card>
          <Card style={[styles.benefitCard, { marginLeft: SPACING.sm }]}>
            <Ionicons name="folder-open-outline" size={22} color={COLORS.primary} style={{ marginBottom: 4 }} />
            <Text style={styles.benefitTitle}>Jurisdictional Access</Text>
            <Text style={styles.benefitDesc}>Filing access to supreme, high, and district courts.</Text>
          </Card>
        </View>

        {/* Profile Upload */}
        <View style={styles.photoContainer}>
          <TouchableOpacity onPress={pickImage} style={styles.photoButton} activeOpacity={0.8}>
            <Avatar name="Photo" photoUrl={photo} size={90} style={styles.avatar} />
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={14} color={COLORS.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.photoLabel}>Upload Profile Photo</Text>
        </View>

        {/* Form Fields */}
        <View style={styles.form}>
          <Controller
            control={control}
            name="name"
            rules={{ required: 'Full name is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Full Name (as in Bar License)"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Adv. Rajesh Kumar"
                icon="person-outline"
                error={errors.name?.message}
              />
            )}
          />

          {/* Verified Mobile Display */}
          <View style={styles.verifiedMobileWrapper}>
            <Text style={styles.verifiedMobileLabel}>Mobile Number (Verified)</Text>
            <View style={styles.verifiedMobileField}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} style={{ marginRight: 6 }} />
              <Text style={styles.verifiedMobileText}>+91 {session?.mobile}</Text>
            </View>
          </View>

          <Controller
            control={control}
            name="registrationNumber"
            rules={{ required: 'Registration number is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Bar Council Registration Number"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. MAH/2456/2012"
                icon="card-outline"
                error={errors.registrationNumber?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="copNumber"
            render={({ field: { onChange, value } }) => (
              <Input
                label="COP Number (Optional)"
                value={value || ''}
                onChangeText={onChange}
                placeholder="e.g. COP-87654"
                icon="ribbon-outline"
                error={errors.copNumber?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="barAssociation"
            rules={{ required: 'Bar association is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Bar Association Name"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Delhi High Court Bar Association"
                icon="business-outline"
                error={errors.barAssociation?.message}
              />
            )}
          />

          {/* Court Picker Dropdown */}
          <Controller
            control={control}
            name="court"
            rules={{ required: 'Court is required' }}
            render={({ field: { value } }) => (
              <View style={styles.dropdownContainer}>
                <Text style={styles.dropdownLabel}>Primary Practice Court</Text>
                <TouchableOpacity 
                  onPress={() => setShowCourtModal(true)} 
                  style={[styles.dropdownTrigger, !!errors.court && styles.dropdownTriggerError]}
                >
                  <Ionicons name="home-outline" size={20} color={COLORS.textMuted} style={{ marginRight: 8 }} />
                  <Text style={[styles.dropdownValue, !value && { color: COLORS.textMuted }]}>
                    {value || 'Select Primary Court'}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
                {errors.court && <Text style={styles.dropdownErrorText}>{errors.court.message}</Text>}
              </View>
            )}
          />

          <Controller
            control={control}
            name="location"
            rules={{ required: 'Location is required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="City / Location"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Mumbai"
                icon="location-outline"
                error={errors.location?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="practiceAreas"
            rules={{ required: 'Practice areas are required' }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Practice Areas (Comma separated)"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Civil, Criminal, Corporate"
                icon="briefcase-outline"
                error={errors.practiceAreas?.message}
              />
            )}
          />

          {/* Consent Checkbox */}
          <Controller
            control={control}
            name="consent"
            render={({ field: { onChange, value } }) => (
              <View style={styles.consentContainer}>
                <TouchableOpacity 
                  activeOpacity={0.8} 
                  onPress={() => onChange(!value)} 
                  style={[styles.checkbox, value && styles.checkboxChecked]}
                >
                  {value && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
                </TouchableOpacity>
                <Text style={styles.consentText}>
                  I hereby accept the Terms of Professional Conduct under the Advocates Act.
                </Text>
              </View>
            )}
          />
          {errors.consent && <Text style={styles.consentErrorText}>{errors.consent.message}</Text>}

          <Button
            title="Complete Registration"
            onPress={handleSubmit(onSubmit)}
            loading={registerMutation.isPending || authLoading}
            style={styles.submitBtn}
          />
        </View>

        {/* Court Selection Modal */}
        <RNModal visible={showCourtModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Court jurisdiction</Text>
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
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: SPACING.lg,
  },
  heroSection: {
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  title: {
    fontSize: SIZES.h1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.caption + 2,
    color: COLORS.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  benefitsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xl,
  },
  benefitCard: {
    flex: 1,
    padding: SPACING.md,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  benefitTitle: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  benefitDesc: {
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 12,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  photoButton: {
    position: 'relative',
  },
  avatar: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  photoLabel: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    marginTop: SPACING.sm,
  },
  form: {
    width: '100%',
    paddingBottom: SPACING.xxl,
  },
  verifiedMobileWrapper: {
    marginBottom: SPACING.lg,
  },
  verifiedMobileLabel: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  verifiedMobileField: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: '#F3F4F6', // Disabled Gray
    paddingHorizontal: SPACING.sm,
  },
  verifiedMobileText: {
    fontSize: SIZES.body - 1,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  submitBtn: {
    marginTop: SPACING.lg,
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
  // Consent box
  consentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingHorizontal: 4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  consentText: {
    fontSize: SIZES.caption + 1,
    color: COLORS.text,
    flex: 1,
    lineHeight: 16,
  },
  consentErrorText: {
    fontSize: SIZES.caption,
    color: COLORS.danger,
    marginTop: 4,
    marginLeft: 4,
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
