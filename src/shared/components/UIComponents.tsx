import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View, 
  TextInput, 
  Image, 
  Modal as RNModal, 
  ActivityIndicator,
  Animated,
  Dimensions
} from 'react-native';
import { COLORS, SPACING, SIZES, SHADOWS, TYPOGRAPHY } from '../theme/theme';
import { Ionicons } from '@expo/vector-icons';

// ==================== BUTTON ====================
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: any;
  textStyle?: any;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
}) => {
  const getStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          btn: styles.btnSecondary,
          text: styles.textSecondary,
        };
      case 'danger':
        return {
          btn: styles.btnDanger,
          text: styles.textDanger,
        };
      case 'ghost':
        return {
          btn: styles.btnGhost,
          text: styles.textGhost,
        };
      default:
        return {
          btn: styles.btnPrimary,
          text: styles.textPrimary,
        };
    }
  };

  const currentStyles = getStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btnBase,
        currentStyles.btn,
        disabled && styles.btnDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'secondary' ? COLORS.primary : COLORS.white} />
      ) : (
        <View style={styles.btnContent}>
          {icon && (
            <Ionicons
              name={icon}
              size={18}
              color={variant === 'secondary' || variant === 'ghost' ? COLORS.primary : COLORS.white}
              style={{ marginRight: 6 }}
            />
          )}
          <Text style={[styles.btnTextBase, currentStyles.text, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// ==================== INPUT ====================
interface InputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'number-pad' | 'decimal-pad' | 'numeric' | 'email-address' | 'phone-pad';
  icon?: keyof typeof Ionicons.glyphMap;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  onFocus?: () => void;
  style?: any;
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry,
  keyboardType = 'default',
  icon,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  onFocus,
  style,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.inputContainer, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          !!error && styles.inputWrapperError,
          multiline && { height: 44 * (numberOfLines || 3) },
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={error ? COLORS.danger : isFocused ? COLORS.primary : COLORS.textMuted}
            style={{ marginRight: 8 }}
          />
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          style={[styles.textInput, multiline && { textAlignVertical: 'top', paddingTop: 8 }]}
          onFocus={() => {
            setIsFocused(true);
            onFocus?.();
          }}
          onBlur={() => setIsFocused(false)}
        />
      </View>
      {error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
};

// ==================== CARD ====================
interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
}

export const Card: React.FC<CardProps> = ({ children, onPress, style }) => {
  const CardView = onPress ? TouchableOpacity : View;
  return (
    // @ts-ignore
    <CardView activeOpacity={0.9} onPress={onPress} style={[styles.card, style]}>
      {children}
    </CardView>
  );
};

// ==================== CHIP ====================
interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: any;
}

export const Chip: React.FC<ChipProps> = ({ label, selected = false, onPress, style }) => {
  const ChipWrapper = onPress ? TouchableOpacity : View;
  return (
    // @ts-ignore
    <ChipWrapper
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.chip,
        selected && styles.chipSelected,
        style
      ]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </ChipWrapper>
  );
};

// ==================== AVATAR ====================
interface AvatarProps {
  name: string;
  photoUrl?: string;
  size?: number;
  style?: any;
}

export const Avatar: React.FC<AvatarProps> = ({ name, photoUrl, size = 50, style }) => {
  const getInitials = (n: string) => {
    if (!n) return '';
    const parts = n.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  const isImageValid = photoUrl && (photoUrl.startsWith('http') || photoUrl.startsWith('file'));

  return (
    <View style={[styles.avatar, containerStyle, style]}>
      {isImageValid ? (
        <Image source={{ uri: photoUrl }} style={[styles.avatarImage, containerStyle]} />
      ) : (
        <Text style={[styles.avatarInitials, { fontSize: size * 0.4 }]}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
};

// ==================== SECTION ====================
interface SectionProps {
  title: string;
  children: React.ReactNode;
  seeAllTitle?: string;
  onSeeAllPress?: () => void;
  style?: any;
}

export const Section: React.FC<SectionProps> = ({
  title,
  children,
  seeAllTitle,
  onSeeAllPress,
  style,
}) => {
  return (
    <View style={[styles.section, style]}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {seeAllTitle && onSeeAllPress && (
          <TouchableOpacity onPress={onSeeAllPress}>
            <Text style={styles.sectionLink}>{seeAllTitle}</Text>
          </TouchableOpacity>
        )}
      </View>
      {children}
    </View>
  );
};

// ==================== SEARCH BAR ====================
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  style?: any;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search...',
  onFilterPress,
  style,
}) => {
  return (
    <View style={[styles.searchBar, style]}>
      <View style={styles.searchInner}>
        <Ionicons name="search" size={20} color={COLORS.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
        />
        {value.length > 0 && (
          <TouchableOpacity onPress={() => onChangeText('')} style={{ padding: 4 }}>
            <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {onFilterPress && (
        <TouchableOpacity activeOpacity={0.7} onPress={onFilterPress} style={styles.filterBtn}>
          <Ionicons name="options-outline" size={20} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// ==================== HEADER ====================
interface HeaderProps {
  title: string;
  onBackPress?: () => void;
  rightActionIcon?: keyof typeof Ionicons.glyphMap;
  onRightActionPress?: () => void;
  style?: any;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onBackPress,
  rightActionIcon,
  onRightActionPress,
  style,
}) => {
  return (
    <View style={[styles.header, style]}>
      <View style={styles.headerLeft}>
        {onBackPress && (
          <TouchableOpacity onPress={onBackPress} style={styles.headerBackBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
      </View>
      {rightActionIcon && onRightActionPress && (
        <TouchableOpacity onPress={onRightActionPress} style={styles.headerRightAction}>
          <Ionicons name={rightActionIcon} size={24} color={COLORS.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// ==================== MODAL ====================
interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ visible, onClose, title, children }) => {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            {children}
          </View>
        </View>
      </View>
    </RNModal>
  );
};

// ==================== TOAST ====================
interface ToastProps {
  message: string;
  visible: boolean;
  type?: 'success' | 'warning' | 'danger';
  onDismiss?: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  visible,
  type = 'success',
  onDismiss,
}) => {
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(2500),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onDismiss?.();
      });
    }
  }, [visible]);

  if (!visible) return null;

  const getBgColor = () => {
    switch (type) {
      case 'danger': return COLORS.danger;
      case 'warning': return COLORS.warning;
      default: return COLORS.success;
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'danger': return 'close-circle';
      case 'warning': return 'alert-circle';
      default: return 'checkmark-circle';
    }
  };

  return (
    <Animated.View style={[styles.toast, { backgroundColor: getBgColor(), opacity: fadeAnim }]}>
      <Ionicons name={getIcon()} size={20} color={COLORS.white} style={{ marginRight: 8 }} />
      <Text style={styles.toastText}>{message}</Text>
    </Animated.View>
  );
};

// ==================== SKELETON LOADER ====================
interface SkeletonProps {
  width?: any;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const [opacity] = useState(new Animated.Value(0.3));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  // Button
  btnBase: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  btnPrimary: {
    backgroundColor: COLORS.primary,
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  btnDanger: {
    backgroundColor: COLORS.danger,
  },
  btnGhost: {
    backgroundColor: 'transparent',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnTextBase: {
    fontSize: SIZES.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  textPrimary: {
    color: COLORS.white,
  },
  textSecondary: {
    color: COLORS.primary,
  },
  textDanger: {
    color: COLORS.white,
  },
  textGhost: {
    color: COLORS.primary,
  },

  // Input
  inputContainer: {
    marginBottom: SPACING.lg,
    width: '100%',
  },
  inputLabel: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.sm,
  },
  inputWrapperFocused: {
    borderColor: COLORS.primary,
  },
  inputWrapperError: {
    borderColor: COLORS.danger,
  },
  textInput: {
    flex: 1,
    fontSize: SIZES.body,
    color: COLORS.text,
    height: '100%',
  },
  inputErrorText: {
    fontSize: SIZES.caption,
    color: COLORS.danger,
    marginTop: SPACING.xs,
  },

  // Card
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS,
  },

  // Chip
  chip: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
    marginRight: 6,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.medium as any,
  },
  chipTextSelected: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },

  // Avatar
  avatar: {
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  avatarImage: {
    resizeMode: 'cover',
  },
  avatarInitials: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weights.bold as any,
  },

  // Section
  section: {
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: SIZES.h2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
  },
  sectionLink: {
    fontSize: SIZES.caption + 2,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary,
  },

  // Search Bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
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
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: SIZES.body - 1,
    color: COLORS.text,
    height: '100%',
  },
  filterBtn: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },

  // Header
  header: {
    height: 60,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerBackBtn: {
    marginRight: SPACING.md,
    padding: 4,
  },
  headerTitle: {
    fontSize: SIZES.h2,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.text,
    flex: 1,
  },
  headerRightAction: {
    padding: 4,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  modalContent: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxHeight: '80%',
    ...SHADOWS,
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
  modalBody: {
    padding: SPACING.lg,
  },

  // Toast
  toast: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    borderRadius: 8,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 9999,
  },
  toastText: {
    color: COLORS.white,
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    flex: 1,
  },

  // Skeleton
  skeleton: {
    backgroundColor: '#E5E7EB',
  },
});
