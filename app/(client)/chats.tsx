import React from 'react';
import { useAuthStore } from '../../src/modules/auth/authStore';
import { ChatListView } from '../../src/shared/components/ChatListView';

export default function ClientChatsScreen() {
  const session = useAuthStore((state) => state.session);
  const clientId = session?.profileId || 'cli-1';

  return <ChatListView currentUserId={clientId} role="Client" chatRoute="/(client)/chat" />;
}
