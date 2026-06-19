import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { NotificationService } from '../../services/repositories/notificationRepository';
import { useNotificationStore } from './notificationStore';
import { useEffect } from 'react';

export const useNotificationsQuery = (recipientId: string) => {
  const setUnreadCount = useNotificationStore(state => state.setUnreadCount);
  
  const query = useQuery({
    queryKey: ['notifications', recipientId],
    queryFn: () => NotificationService.getNotifications(recipientId),
    enabled: !!recipientId,
  });

  // Keep badge count synced with Zustand
  useEffect(() => {
    if (query.data) {
      const unread = query.data.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    }
  }, [query.data, setUnreadCount]);

  return query;
};

export const useMarkNotificationReadMutation = (recipientId: string) => {
  const queryClient = useQueryClient();
  const decrementUnread = useNotificationStore(state => state.decrementUnread);
  
  return useMutation({
    mutationFn: (notifId: string) => NotificationService.markAsRead(notifId),
    onSuccess: () => {
      decrementUnread();
      queryClient.invalidateQueries({ queryKey: ['notifications', recipientId] });
    },
  });
};
