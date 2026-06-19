import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../src/shared/theme/theme';
import { Button, Input, Avatar, Toast } from '../src/shared/components/UIComponents';
import { useAuthStore } from '../src/modules/auth/authStore';
import { useCreateClientMutation } from '../src/modules/client/clientHooks';
import { Ionicons } from '@expo/vector-icons';

// Form Validation Schema
const clientRegisterSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  legalInterest: z.string().min(3, 'Please specify your primary legal area of interest'),
  emergencyContact: z.string()
    .length(10, 'Emergency contact must be a 10 digit number'),
});

type ClientRegisterForm = z.infer<typeof clientRegisterSchema>;

export default function RegisterClientScreen() {
  const session = useAuthStore(state => state.session);
  const completeRegistration = useAuthStore(state => state.completeRegistration);
  
  const createClientMutation = useCreateClientMutation();
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'danger' });

  const { control, handleSubmit, formState: { errors } } = useForm<ClientRegisterForm>({
    defaultValues: {
      name: '',
      email: '',
      legalInterest: '',
      emergencyContact: '',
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

  const onSubmit = async (data: ClientRegisterForm) => {
    try {
      // Register client in mock client database
      const savedClient = await createClientMutation.mutateAsync({
        name: data.name,
        photo: photo || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
        email: data.email || 'not-provided@client.com',
        legalInterest: data.legalInterest,
        emergencyContact: data.emergencyContact,
        mobile: session?.mobile || '1234500000',
      });

      // Store the client's mock DB id in the session so all screens can use it
      await completeRegistration(data.name, savedClient.id);

      setToast({ visible: true, message: 'Client Profile Created!', type: 'success' });
      
      setTimeout(() => {
        router.replace('/(client)/dashboard');
      }, 1000);
    } catch (err: any) {
      setToast({ visible: true, message: err.message || 'Registration failed', type: 'danger' });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Client Registration</Text>
          <Text style={styles.subtitle}>Create your profile to track hearings and secure counsel.</Text>
        </View>

        {/* Profile Photo Upload */}
        <View style={styles.photoContainer}>
          <TouchableOpacity onPress={pickImage} style={styles.photoButton} activeOpacity={0.8}>
            <Avatar name="Photo" photoUrl={photo} size={100} style={styles.avatar} />
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={16} color={COLORS.white} />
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
                label="Full Name"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Rohan Deshmukh"
                icon="person-outline"
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Email Address (Optional)"
                value={value || ''}
                onChangeText={onChange}
                placeholder="e.g. rohan@gmail.com"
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
                label="Primary Legal Interest"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Property Dispute, Criminal Defense"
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
              validate: (val) =>
                /^\d{10}$/.test(val) || 'Emergency contact must be a 10 digit number',
            }}
            render={({ field: { onChange, value } }) => (
              <Input
                label="Emergency Contact Number"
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
            title="Complete Profile"
            onPress={handleSubmit(onSubmit)}
            loading={createClientMutation.isPending}
            style={styles.submitBtn}
          />
        </View>

        {/* Policy Footer Links */}
        <View style={styles.footerContainer}>
          <View style={styles.linksRow}>
            <Text style={styles.linkText}>Terms of Service</Text>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.linkText}>Privacy Policy</Text>
          </View>
        </View>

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
    justifyContent: 'space-between',
  },
  header: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: SIZES.h1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: SIZES.body - 2,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
    lineHeight: 18,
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
    width: 32,
    height: 32,
    borderRadius: 16,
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
    paddingBottom: SPACING.xl,
  },
  submitBtn: {
    marginTop: SPACING.lg,
  },
  footerContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  bullet: {
    fontSize: 8,
    color: COLORS.border,
    marginHorizontal: 8,
  },
});
