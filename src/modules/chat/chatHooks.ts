import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChatService } from '../../services/repositories/chatRepository';

export const useChatThreadsQuery = (userId: string) => {
  return useQuery({
    queryKey: ['chats', userId],
    queryFn: () => ChatService.getThreads(userId),
    enabled: !!userId,
  });
};

export const useChatThreadQuery = (chatId: string) => {
  return useQuery({
    queryKey: ['chat', chatId],
    queryFn: () => ChatService.getThreadById(chatId),
    enabled: !!chatId,
  });
};

export const useSendMessageMutation = (chatId: string, userId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { senderId: string; senderRole: 'Advocate' | 'Client'; text: string }) =>
      ChatService.sendMessage(chatId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', chatId] });
      queryClient.invalidateQueries({ queryKey: ['chats', userId] });
    },
  });
};
