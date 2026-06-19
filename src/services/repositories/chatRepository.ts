import { MockDatabase } from '../mock/mockDatabase';
import { delay } from './authRepository';
import { IS_MOCK_MODE, http } from '../api/apiClient';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: 'Advocate' | 'Client';
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

export interface ChatThread {
  id: string;
  caseId: string;
  advocateId: string;
  clientId: string;
  messages: ChatMessage[];
}

export class ChatService {
  static async getThreads(userId: string): Promise<ChatThread[]> {
    if (!IS_MOCK_MODE) {
      const data = await http.get('/chats');
      return data.chats || [];
    }
    await delay(500);
    return MockDatabase.getChatsForUser(userId);
  }

  static async getThreadById(chatId: string): Promise<ChatThread | null> {
    if (!IS_MOCK_MODE) {
      const data = await http.get(`/chats/${chatId}`);
      return data.chat || null;
    }
    await delay(400);
    return MockDatabase.getChatById(chatId);
  }

  static async sendMessage(
    chatId: string,
    message: { senderId: string; senderRole: 'Advocate' | 'Client'; text: string }
  ): Promise<ChatMessage> {
    if (!IS_MOCK_MODE) {
      const data = await http.post(`/chats/${chatId}/messages`, message);
      return data.message;
    }
    await delay(300);
    return MockDatabase.sendMessage(chatId, message);
  }
}
