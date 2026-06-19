import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
   
  FlatList, 
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../src/shared/theme/theme';
import { Button, Input, Card, Header, Avatar, Toast } from '../../src/shared/components/UIComponents';
import { useCaseStore } from '../../src/modules/case/caseStore';
import { useSearchClientsQuery, useCreateClientMutation } from '../../src/modules/client/clientHooks';
import { Ionicons } from '@expo/vector-icons';
import { Modal as RNModal } from 'react-native';

const clientSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Please enter a valid email address'),
  legalInterest: z.string().min(3, 'Specify primary legal area'),
  emergencyContact: z.string().length(10, 'Contact number must be 10 digits'),
  mobile: z.string().length(10, 'Mobile number must be 10 digits'),
});

type ClientFormValues = z.infer<typeof clientSchema>;

export default function AssignClientScreen() {
  const { setLinkedClient } = useCaseStore();
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'danger' });
  
  // Selection Control State
  const [selectedItem, setSelectedItem] = useState<{ id: string; name: string } | null>(null);

  const { data: clients = [], isLoading } = useSearchClientsQuery(search);
  const createClientMutation = useCreateClientMutation();

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ClientFormValues>({
    defaultValues: {
      name: '',
      email: '',
      legalInterest: '',
      emergencyContact: '',
      mobile: '',
    }
  });

  const handleLinkPress = () => {
    if (!selectedItem) return;
    setLinkedClient(selectedItem.id, selectedItem.name);
    setToast({ visible: true, message: `Client linked: ${selectedItem.name}`, type: 'success' });
    setTimeout(() => {
      router.back();
    }, 800);
  };

  const onCreateClient = async (data: ClientFormValues) => {
    try {
      const newClient = await createClientMutation.mutateAsync({
        ...data,
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      });
      
      setShowCreateModal(false);
      reset();
      
      // Select and link on create
      setLinkedClient(newClient.id, newClient.name);
      router.back();
    } catch (err: any) {
      setToast({ visible: true, message: err.message || 'Failed to create client', type: 'danger' });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Assign Client to Case" onBackPress={() => router.back()} />
      
      <View style={styles.container}>
        {/* Search & Shortcut Row */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInner}>
            <Ionicons name="search" size={20} color={COLORS.textMuted} style={{ marginRight: 8 }} />
            <Input
              value={search}
              onChangeText={setSearch}
              placeholder="Search by name or mobile..."
              style={styles.searchInputStyle}
            />
          </View>
          <Button
            title="New Client"
            onPress={() => setShowCreateModal(true)}
            icon="person-add"
            style={styles.createBtn}
          />
        </View>

        {/* Informational Banner */}
        <Card style={styles.infoBanner}>
          <Ionicons name="information-circle-outline" size={22} color={COLORS.primary} style={{ marginRight: 8 }} />
          <Text style={styles.infoBannerText}>
            Linking a client enables automated SMS notifications, hearing alerts, and case status syncs in real-time.
          </Text>
        </Card>

        <Text style={styles.sectionTitle}>Recent Clients</Text>

        {/* Clients List */}
        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={clients}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => setSelectedItem({ id: item.id, name: item.name })}
                >
                  <Card style={[styles.clientCard, isSelected && styles.clientCardSelected]}>
                    <Avatar name={item.name} photoUrl={item.photo} size={48} />
                    
                    <View style={styles.clientDetails}>
                      <View style={styles.nameRow}>
                        <Text style={styles.clientName}>{item.name}</Text>
                        <View style={styles.verificationBadge}>
                          <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                          <Text style={styles.verificationBadgeText}>VERIFIED</Text>
                        </View>
                      </View>
                      <Text style={styles.clientInfo}>Mobile: {item.mobile}</Text>
                    </View>

                    {/* Radio Button Selection Control */}
                    <View style={[styles.radioButton, isSelected && styles.radioButtonSelected]}>
                      {isSelected && <View style={styles.radioButtonInner} />}
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>No clients found</Text>
              </View>
            }
          />
        )}

        {/* Primary CTA button */}
        <View style={styles.footer}>
          <Button
            title="Link Client"
            onPress={handleLinkPress}
            disabled={!selectedItem}
            icon="link-outline"
            style={styles.linkCtaBtn}
          />
        </View>
      </View>

      {/* Create Client Modal */}
      <RNModal visible={showCreateModal} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Client</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView contentContainerStyle={styles.modalForm} keyboardShouldPersistTaps="handled">
              <Controller
                control={control}
                name="name"
                rules={{ required: 'Name is required' }}
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Client Full Name"
                    value={value}
                    onChangeText={onChange}
                    placeholder="e.g. Sunil Gupta"
                    icon="person-outline"
                    error={errors.name?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="mobile"
                rules={{
                  required: 'Mobile is required',
                  validate: (val) => /^\d{10}$/.test(val) || 'Mobile must be a 10 digit number',
                }}
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Mobile Number"
                    value={value}
                    onChangeText={(t) => onChange(t.replace(/[^0-9]/g, ''))}
                    placeholder="e.g. 1234500003"
                    keyboardType="phone-pad"
                    icon="call-outline"
                    maxLength={10}
                    error={errors.mobile?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                rules={{ required: 'Email is required' }}
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Email Address"
                    value={value}
                    onChangeText={onChange}
                    placeholder="e.g. sunil@outlook.com"
                    keyboardType="email-address"
                    icon="mail-outline"
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="legalInterest"
                rules={{ required: 'Legal interest is required' }}
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Primary Legal Matter Type"
                    value={value}
                    onChangeText={onChange}
                    placeholder="e.g. Bail Application"
                    icon="document-text-outline"
                    error={errors.legalInterest?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="emergencyContact"
                rules={{
                  required: 'Emergency contact is required',
                  validate: (val) => /^\d{10}$/.test(val) || 'Emergency contact must be a 10 digit number',
                }}
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Emergency Contact"
                    value={value}
                    onChangeText={(t) => onChange(t.replace(/[^0-9]/g, ''))}
                    placeholder="e.g. 9876543210"
                    keyboardType="phone-pad"
                    icon="call-outline"
                    maxLength={10}
                    error={errors.emergencyContact?.message}
                  />
                )}
              />

              <Button
                title="Create & Link Client"
                onPress={handleSubmit(onCreateClient)}
                loading={createClientMutation.isPending}
                style={styles.modalSubmitBtn}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  searchInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.sm,
    height: 48,
  },
  searchInputStyle: {
    flex: 1,
    marginBottom: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    height: '100%',
  },
  createBtn: {
    marginLeft: SPACING.sm,
    height: 48,
    paddingHorizontal: SPACING.md,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEFE5',
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  infoBannerText: {
    flex: 1,
    fontSize: SIZES.caption + 1,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    lineHeight: 16,
  },
  sectionTitle: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: SPACING.xl,
  },
  clientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderColor: COLORS.border,
  },
  clientCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.accent,
  },
  clientDetails: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  clientName: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.sm,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  verificationBadgeText: {
    fontSize: 7,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.success,
    marginLeft: 2,
  },
  clientInfo: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: COLORS.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: SIZES.body,
    color: COLORS.textMuted,
  },
  footer: {
    paddingVertical: SPACING.sm,
  },
  linkCtaBtn: {
    width: '100%',
  },
  // Modal Style
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '90%',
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
  modalForm: {
    padding: SPACING.lg,
    paddingBottom: 40,
  },
  modalSubmitBtn: {
    marginTop: SPACING.md,
  },
});
