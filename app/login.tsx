import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../src/shared/theme/theme';
import { Button, Input, Toast, Card } from '../src/shared/components/UIComponents';
import { BrandLogo } from '../src/shared/components/BrandLogo';
import { useAuthStore } from '../src/modules/auth/authStore';
import { Ionicons } from '@expo/vector-icons';

// Schema Validation
const mobileSchema = z.object({
  mobile: z.string()
    .length(10, 'Mobile number must be exactly 10 digits')
    .refine((val) => /^\d{10}$/.test(val), 'Enter a valid 10-digit mobile number'),
});

const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
});

type MobileForm = z.infer<typeof mobileSchema>;
type OtpForm = z.infer<typeof otpSchema>;

export default function LoginScreen() {
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [mobileNumber, setMobileNumber] = useState('');
  
  const sendOtpStore = useAuthStore(state => state.sendOtp);
  const verifyOtpStore = useAuthStore(state => state.verifyOtp);
  const authLoading = useAuthStore(state => state.isLoading);
  
  const [isFocused, setIsFocused] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'danger' });
  const otpInputRef = useRef<TextInput>(null);

  // Auto-focus OTP input as soon as the OTP step becomes visible
  useEffect(() => {
    if (step === 'otp') {
      const t = setTimeout(() => otpInputRef.current?.focus(), 300);
      return () => clearTimeout(t);
    }
  }, [step]);

  // Forms
  const { control: mobileControl, handleSubmit: handleMobileSubmit, formState: { errors: mobileErrors } } = useForm<MobileForm>({
    defaultValues: { mobile: '' },
  });

  const { control: otpControl, handleSubmit: handleOtpSubmit, formState: { errors: otpErrors } } = useForm<OtpForm>({
    defaultValues: { otp: '' },
  });

  const handleHelp = () => {
    Alert.alert(
      'System Access Assistance',
      'Stage testing mode — SMS is bypassed.\n\nEnter any 10-digit mobile number, then use OTP: 111111\n\nDemo accounts with pre-loaded data:\n• Advocate: 1234599999\n• Client: 1234500001',
      [{ text: 'Dismiss' }]
    );
  };

  const handleResend = () => {
    setToast({ visible: true, message: 'OTP resent to +91 ' + mobileNumber + ': 111111', type: 'success' });
  };

  const onSendOtp = async (data: MobileForm) => {
    try {
      await sendOtpStore(data.mobile);
      setMobileNumber(data.mobile);
      setStep('otp');
      setToast({ visible: true, message: 'OTP sent: 111111', type: 'success' });
    } catch (e: any) {
      setToast({ visible: true, message: e.message || 'Failed to send OTP', type: 'danger' });
    }
  };

  const onVerifyOtp = async (data: OtpForm) => {
    try {
      await verifyOtpStore(mobileNumber, data.otp);
      setToast({ visible: true, message: 'Identity verified successfully!', type: 'success' });

      const currentSession = useAuthStore.getState().session;

      setTimeout(() => {
        if (!currentSession?.role) {
          router.replace('/role-select');
        } else if (currentSession.role === 'Advocate') {
          router.replace(currentSession.isRegistered ? '/(advocate)/(tabs)/dashboard' : '/register-advocate');
        } else {
          router.replace(currentSession.isRegistered ? '/(client)/dashboard' : '/register-client');
        }
      }, 800);
    } catch (e: any) {
      setToast({ visible: true, message: e.message || 'Incorrect OTP. Try 111111.', type: 'danger' });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          
          {/* Header */}
          <View style={styles.headerBar}>
            <BrandLogo size={36} />
            <TouchableOpacity onPress={handleHelp} style={styles.helpButton}>
              <Ionicons name="help-circle-outline" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {/* Secure Access Shield Section */}
          <Card style={styles.securitySection}>
            <View style={styles.shieldWrapper}>
              <Ionicons name="shield-checkmark" size={32} color={COLORS.primary} />
            </View>
            <View style={styles.securityTextWrapper}>
              <Text style={styles.securityTitle}>Secure Access</Text>
              <Text style={styles.securityDesc}>
                Access is restricted to authorized legal practitioners and verified litigants. Multi-factor encryption applies.
              </Text>
            </View>
          </Card>

          {step === 'mobile' ? (
            <View style={styles.formContainer}>
              <View style={styles.phoneInputRow}>
                <View style={styles.countryCodeBox}>
                  <Text style={styles.countryCodeText}>+91</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={mobileControl}
                    name="mobile"
                    rules={{
                      validate: value => {
                        const result = mobileSchema.safeParse({ mobile: value });
                        if (!result.success) {
                          return result.error.issues[0].message;
                        }
                        return true;
                      }
                    }}
                    render={({ field: { onChange, value } }) => (
                      <Input
                        value={value}
                        onChangeText={(t) => onChange(t.replace(/[^0-9]/g, ''))}
                        placeholder="Mobile Number (e.g. 1234567890)"
                        keyboardType="phone-pad"
                        icon="phone-portrait-outline"
                        maxLength={10}
                        error={mobileErrors.mobile?.message}
                        style={{ marginBottom: 0 }}
                      />
                    )}
                  />
                </View>
              </View>

              <Button
                title="Verify & Continue"
                onPress={handleMobileSubmit(onSendOtp)}
                loading={authLoading}
                style={styles.submitBtn}
              />
            </View>
          ) : (
            <View style={styles.formContainer}>
              <Text style={styles.otpHeaderLabel}>Verification Code Sent to +91 {mobileNumber}</Text>
              
              <Controller
                control={otpControl}
                name="otp"
                rules={{
                  validate: value => {
                    const result = otpSchema.safeParse({ otp: value });
                    if (!result.success) {
                      return result.error.issues[0].message;
                    }
                    return true;
                  }
                }}
                render={({ field: { onChange, value } }) => (
                  <View style={styles.otpOuterWrapper}>
                    {/* Pressable wrapper: tapping anywhere in the OTP area focuses the hidden input */}
                    <Pressable onPress={() => otpInputRef.current?.focus()}>
                      <View style={styles.digitBoxesRow} pointerEvents="none">
                        {[0, 1, 2, 3, 4, 5].map((idx) => {
                          const digit = value[idx] || '';
                          // The next box to fill is always highlighted on this screen;
                          // it gets a stronger ring while the input is actually focused.
                          const isCursor = idx === Math.min(value.length, 5) && digit === '';
                          return (
                            <View
                              key={idx}
                              style={[
                                styles.digitBox,
                                digit !== '' && styles.digitBoxActive,
                                isCursor && styles.digitBoxCursor,
                                isCursor && isFocused && styles.digitBoxCursorFocused,
                              ]}
                            >
                              <Text style={styles.digitBoxText}>{digit}</Text>
                            </View>
                          );
                        })}
                      </View>
                    </Pressable>

                    {/* Off-screen but still mounted so keyboard stays attached */}
                    <TextInput
                      ref={otpInputRef}
                      value={value}
                      onChangeText={onChange}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      maxLength={6}
                      keyboardType="number-pad"
                      style={styles.hiddenInput}
                      caretHidden={true}
                    />

                    {otpErrors.otp?.message && (
                      <Text style={styles.otpErrorText}>{otpErrors.otp?.message}</Text>
                    )}
                  </View>
                )}
              />

              <Button
                title="Verify & Continue"
                onPress={handleOtpSubmit(onVerifyOtp)}
                loading={authLoading}
                style={styles.submitBtn}
              />

              <View style={styles.otpActionsRow}>
                <TouchableOpacity onPress={handleResend} style={styles.resendBtn}>
                  <Text style={styles.resendText}>Resend OTP</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setStep('mobile')} style={styles.editBtn}>
                  <Text style={styles.editText}>Change Mobile</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Feature Trust Cards */}
          <View style={styles.featuresRow}>
            <View style={styles.featureCard}>
              <Ionicons name="scale-outline" size={20} color={COLORS.primary} style={{ marginBottom: 4 }} />
              <Text style={styles.featureCardTitle}>Legal Compliance</Text>
              <Text style={styles.featureCardDesc}>E-Filing certified</Text>
            </View>
            <View style={[styles.featureCard, { marginLeft: SPACING.md }]}>
              <Ionicons name="checkmark-done-circle-outline" size={20} color={COLORS.primary} style={{ marginBottom: 4 }} />
              <Text style={styles.featureCardTitle}>Govt. Verified</Text>
              <Text style={styles.featureCardDesc}>Digital ledger secure</Text>
            </View>
          </View>

          {/* Trust and Encryption Footer Indicators */}
          <View style={styles.footerContainer}>
            <View style={styles.encryptionBadge}>
              <Ionicons name="lock-closed" size={12} color={COLORS.textMuted} style={{ marginRight: 4 }} />
              <Text style={styles.encryptionText}>256-bit End-to-End Encryption</Text>
            </View>
            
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
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? SPACING.sm : SPACING.md,
    marginBottom: SPACING.lg,
    width: '100%',
  },
  helpButton: {
    padding: 8,
  },
  securitySection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  shieldWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  securityTextWrapper: {
    flex: 1,
  },
  securityTitle: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  securityDesc: {
    fontSize: SIZES.caption,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginTop: 2,
  },
  formContainer: {
    width: '100%',
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  countryCodeBox: {
    width: 54,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  countryCodeText: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
  },
  submitBtn: {
    marginTop: SPACING.md,
  },
  // OTP elements
  otpHeaderLabel: {
    fontSize: SIZES.caption + 2,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  otpOuterWrapper: {
    marginBottom: SPACING.lg,
  },
  digitBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  digitBox: {
    width: 44,
    height: 48,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  digitBoxActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.accent,
  },
  digitBoxCursor: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.accent,
  },
  digitBoxCursorFocused: {
    borderColor: COLORS.primary,
    borderWidth: 2.5,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  digitBoxText: {
    fontSize: SIZES.h2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
  },
  otpActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.sm,
    marginTop: SPACING.md,
  },
  resendBtn: {
    padding: 8,
  },
  resendText: {
    color: COLORS.primary,
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  editBtn: {
    padding: 8,
  },
  editText: {
    color: COLORS.textMuted,
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.medium as any,
  },
  // Features List
  featuresRow: {
    flexDirection: 'row',
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  featureCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    alignItems: 'center',
  },
  featureCardTitle: {
    fontSize: SIZES.caption + 1,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  featureCardDesc: {
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  // Footer
  footerContainer: {
    alignItems: 'center',
    marginTop: SPACING.lg,
    paddingBottom: Platform.OS === 'ios' ? 10 : 20,
  },
  encryptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  encryptionText: {
    fontSize: 10,
    color: COLORS.textMuted,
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
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.01,
  },
  otpErrorText: {
    fontSize: SIZES.caption,
    color: COLORS.danger,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
});
