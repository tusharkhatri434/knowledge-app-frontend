import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import dayjs from 'dayjs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SIZES } from '../theme/theme';
import { Avatar, SkeletonLoader } from './UIComponents';
import { useChatThreadQuery, useSendMessageMutation } from '../../modules/chat/chatHooks';
import { useAdvocatesQuery } from '../../modules/advocate/advocateHooks';
import { useClientsQuery } from '../../modules/client/clientHooks';

interface ChatConversationViewProps {
  chatId: string;
  currentUserId: string;
  role: 'Advocate' | 'Client';
}

export const ChatConversationView: React.FC<ChatConversationViewProps> = ({
  chatId,
  currentUserId,
  role,
}) => {
  const { data: thread, isLoading } = useChatThreadQuery(chatId);
  const { data: advocates = [] } = useAdvocatesQuery();
  const { data: clients = [] } = useClientsQuery();
  const sendMessage = useSendMessageMutation(chatId, currentUserId);
  const [text, setText] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const listRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  // Manually track keyboard height and lift the input ourselves. Expo SDK 54
  // edge-to-edge breaks the native window-resize that KeyboardAvoidingView
  // relies on, so we measure the keyboard from its events instead.
  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvt, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    });
    const hideSub = Keyboard.addListener(hideEvt, () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // The SafeAreaView already pads the bottom inset (nav bar / home indicator),
  // so subtract it to avoid an extra gap above the keyboard.
  const keyboardOffset = keyboardHeight > 0 ? Math.max(keyboardHeight - insets.bottom, 0) : 0;

  const counterpart = useMemo(() => {
    if (!thread) return { name: '', photo: undefined };
    if (role === 'Client') {
      const adv = advocates.find((a: any) => a.id === thread.advocateId);
      return { name: adv ? `Adv. ${adv.name}` : 'Advocate', photo: adv?.photo };
    }
    const cli = clients.find((c: any) => c.id === thread.clientId);
    return { name: cli?.name || 'Client', photo: cli?.photo };
  }, [thread, advocates, clients, role]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || sendMessage.isPending) return;
    sendMessage.mutate({ senderId: currentUserId, senderRole: role, text: trimmed });
    setText('');
  };

  const renderMessage = ({ item }: { item: any }) => {
    const mine = item.senderId === currentUserId;
    return (
      <View style={[styles.bubbleRow, mine ? styles.bubbleRowMine : styles.bubbleRowTheirs]}>
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
          <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>{item.text}</Text>
          <Text style={[styles.bubbleTime, mine && styles.bubbleTimeMine]}>
            {dayjs(item.timestamp).format('h:mm A')}
            {mine && item.status === 'read' ? '  ✓✓' : mine ? '  ✓' : ''}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Avatar name={counterpart.name || '?'} photoUrl={counterpart.photo} size={38} />
        <Text style={styles.headerTitle} numberOfLines={1}>
          {counterpart.name || 'Chat'}
        </Text>
      </View>

      <View style={[styles.flex, { paddingBottom: keyboardOffset }]}>
        {isLoading || !thread ? (
          <View style={styles.loading}>
            <SkeletonLoader height={48} />
            <SkeletonLoader height={48} />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={thread.messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messages}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          />
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Type a message…"
            placeholderTextColor={COLORS.textMuted}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            activeOpacity={0.8}
            disabled={!text.trim()}
          >
            <Ionicons name="send" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { marginRight: SPACING.sm, padding: 4 },
  headerTitle: { fontSize: SIZES.h3, fontWeight: '700', color: COLORS.text, marginLeft: SPACING.md, flex: 1 },
  messages: { padding: SPACING.lg, gap: SPACING.sm },
  bubbleRow: { flexDirection: 'row' },
  bubbleRowMine: { justifyContent: 'flex-end' },
  bubbleRowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '78%', borderRadius: 16, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  bubbleMine: { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: COLORS.surface, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: COLORS.border },
  bubbleText: { fontSize: 15, color: COLORS.text, lineHeight: 20 },
  bubbleTextMine: { color: COLORS.white },
  bubbleTime: { fontSize: 10, color: COLORS.textMuted, marginTop: 4, alignSelf: 'flex-end' },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.85)' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: SPACING.lg,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    fontSize: 15,
    color: COLORS.text,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  loading: { padding: SPACING.lg, gap: SPACING.md },
});
