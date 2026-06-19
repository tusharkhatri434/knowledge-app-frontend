import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
   
  FlatList, 
  ActivityIndicator, 
  TouchableOpacity 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, SIZES, TYPOGRAPHY } from '../../../src/shared/theme/theme';
import { Card, Header } from '../../../src/shared/components/UIComponents';
import { useNotificationsQuery, useMarkNotificationReadMutation } from '../../../src/modules/notifications/notificationHooks';
import { useAuthStore } from '../../../src/modules/auth/authStore';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

export default function AdvocateAlertsScreen() {
  const session = useAuthStore(state => state.session);
  const advocateId = session?.profileId || 'adv-1';

  const { data: notifications = [], isLoading } = useNotificationsQuery(advocateId);
  const markReadMutation = useMarkNotificationReadMutation(advocateId);

  const handleMarkRead = (id: string, isRead: boolean) => {
    if (!isRead) {
      markReadMutation.mutate(id);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Alert Notification Center" />
      <View style={styles.container}>
        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleMarkRead(item.id, item.isRead)}
              >
                <Card style={[styles.alertCard, !item.isRead && styles.alertCardUnread]}>
                  <View style={styles.alertHeader}>
                    <View style={styles.headerLeft}>
                      <Ionicons 
                        name={item.isRead ? "notifications-outline" : "notifications"} 
                        size={20} 
                        color={item.isRead ? COLORS.textMuted : COLORS.primary} 
                        style={{ marginRight: 8 }} 
                      />
                      <Text style={[styles.alertTitle, !item.isRead && styles.alertTitleUnread]}>
                        {item.title}
                      </Text>
                    </View>
                    {!item.isRead && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.alertDesc}>{item.description}</Text>
                  <Text style={styles.alertTime}>
                    {dayjs(item.timestamp).format('DD MMM YYYY, hh:mm A')}
                  </Text>
                </Card>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="notifications-off-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>No alerts received</Text>
              </View>
            }
          />
        )}
      </View>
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
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: SPACING.xl,
  },
  alertCard: {
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  alertCardUnread: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.accent,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  alertTitle: {
    fontSize: SIZES.body - 1,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.text,
    flex: 1,
  },
  alertTitleUnread: {
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.primary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  alertDesc: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginTop: 2,
  },
  alertTime: {
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: SIZES.body - 1,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
});
