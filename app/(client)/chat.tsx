import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../src/modules/auth/authStore';
import { ChatConversationView } from '../../src/shared/components/ChatConversationView';

export default function ClientChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const session = useAuthStore((state) => state.session);
  const clientId = session?.profileId || 'cli-1';

  return <ChatConversationView chatId={chatId} currentUserId={clientId} role="Client" />;
}
