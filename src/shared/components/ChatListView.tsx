import React, { useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import dayjs from 'dayjs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SIZES } from '../theme/theme';
import { Avatar, SkeletonLoader } from './UIComponents';
import { useChatThreadsQuery } from '../../modules/chat/chatHooks';
import { useAdvocatesQuery } from '../../modules/advocate/advocateHooks';
import { useClientsQuery } from '../../modules/client/clientHooks';

interface ChatListViewProps {
  currentUserId: string;
  role: 'Advocate' | 'Client';
  chatRoute: string;
}

export const ChatListView: React.FC<ChatListViewProps> = ({ currentUserId, role, chatRoute }) => {
  const { data: threads = [], isLoading } = useChatThreadsQuery(currentUserId);
  const { data: advocates = [] } = useAdvocatesQuery();
  const { data: clients = [] } = useClientsQuery();

  // For a Client, the counterpart is the advocate; for an Advocate, it's the client.
  const counterpartFor = useMemo(() => {
    return (thread: any) => {
      if (role === 'Client') {
        const adv = advocates.find((a: any) => a.id === thread.advocateId);
        return { name: adv ? `Adv. ${adv.name}` : 'Advocate', photo: adv?.photo };
      }
      const cli = clients.find((c: any) => c.id === thread.clientId);
      return { name: cli?.name || 'Client', photo: cli?.photo };
    };
  }, [advocates, clients, role]);

  const renderThread = ({ item }: { item: any }) => {
    const counterpart = counterpartFor(item);
    const lastMsg = item.messages[item.messages.length - 1];
    const unread =
      role === 'Client'
        ? item.messages.some((m: any) => m.senderRole === 'Advocate' && m.status !== 'read')
        : item.messages.some((m: any) => m.senderRole === 'Client' && m.status !== 'read');

    return (
      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        onPress={() => router.push({ pathname: chatRoute as any, params: { chatId: item.id } })}
      >
        <Avatar name={counterpart.name} photoUrl={counterpart.photo} size={52} />
        <View style={styles.rowContent}>
          <View style={styles.rowTop}>
            <Text style={styles.name} numberOfLines={1}>
              {counterpart.name}
            </Text>
            {lastMsg && (
              <Text style={styles.time}>{dayjs(lastMsg.timestamp).format('DD MMM')}</Text>
            )}
          </View>
          <View style={styles.rowBottom}>
            <Text style={[styles.preview, unread && styles.previewUnread]} numberOfLines={1}>
              {lastMsg ? lastMsg.text : 'No messages yet'}
            </Text>
            {unread && <View style={styles.dot} />}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      {isLoading ? (
        <View style={styles.loading}>
          <SkeletonLoader height={64} />
          <SkeletonLoader height={64} />
          <SkeletonLoader height={64} />
        </View>
      ) : threads.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="chatbubbles-outline" size={56} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No conversations yet</Text>
        </View>
      ) : (
        <FlatList
          data={threads}
          keyExtractor={(item) => item.id}
          renderItem={renderThread}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { marginRight: SPACING.md, padding: 4 },
  headerTitle: { fontSize: SIZES.h2, fontWeight: '700', color: COLORS.text },
  list: { paddingVertical: SPACING.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
  },
  rowContent: { flex: 1, marginLeft: SPACING.md },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: SIZES.body, fontWeight: '600', color: COLORS.text, flex: 1, marginRight: SPACING.sm },
  time: { fontSize: SIZES.caption, color: COLORS.textMuted },
  rowBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  preview: { fontSize: 14, color: COLORS.textMuted, flex: 1 },
  previewUnread: { color: COLORS.text, fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary, marginLeft: SPACING.sm },
  separator: { height: 1, backgroundColor: COLORS.border, marginLeft: 84 },
  loading: { padding: SPACING.lg, gap: SPACING.md },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  emptyText: { fontSize: SIZES.body, color: COLORS.textMuted },
});
