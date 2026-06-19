import { MockDatabase } from '../mock/mockDatabase';
import { delay } from './authRepository';
import { IS_MOCK_MODE, http } from '../api/apiClient';

export interface Notification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  recipientId: string;
  recipientRole: 'Advocate' | 'Client';
}

export class NotificationService {
  static async getNotifications(recipientId: string): Promise<Notification[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/notifications');
      return (data.notifications || []).map((n: any) => ({
        id: n.id || n._id,
        title: n.title,
        description: n.body || n.description,
        timestamp: n.createdAt || n.timestamp,
        isRead: n.isRead || n.is_read || false,
        recipientId: n.recipientId || recipientId,
        recipientRole: n.recipientRole || 'Advocate',
      }));
    }
    await delay(400);
    const notifs = await MockDatabase.getNotifications();
    return notifs.filter((n: Notification) => n.recipientId === recipientId);
  }

  static async markAsRead(id: string): Promise<Notification | null> {
    if (!IS_MOCK_MODE) {
      await http.put(`/notifications/${id}/read`);
      return null;
    }
    await delay(200);
    return MockDatabase.markNotificationAsRead(id);
  }

  static async markAllAsRead(): Promise<void> {
    if (!IS_MOCK_MODE) {
      await http.put('/notifications/read-all');
      return;
    }
    await delay(300);
  }

  static async registerDevice(token: string, userId: string): Promise<{ success: boolean }> {
    if (!IS_MOCK_MODE) {
      try {
        await http.post('/fcm/token', { token, platform: 'ios' });
      } catch (_) {}
    }
    console.log(`Device registered with token: ${token} for user: ${userId}`);
    return { success: true };
  }
}
