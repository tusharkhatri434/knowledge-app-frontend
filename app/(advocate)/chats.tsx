import React from 'react';
import { useAuthStore } from '../../src/modules/auth/authStore';
import { ChatListView } from '../../src/shared/components/ChatListView';

export default function AdvocateChatsScreen() {
  const session = useAuthStore((state) => state.session);
  const advocateId = session?.profileId || 'adv-1';

  return <ChatListView currentUserId={advocateId} role="Advocate" chatRoute="/(advocate)/chat" />;
}
