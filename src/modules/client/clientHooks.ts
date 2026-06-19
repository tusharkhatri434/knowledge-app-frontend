import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClientService, Client } from '../../services/repositories/clientRepository';

export const useClientsQuery = () => {
  return useQuery({
    queryKey: ['clients'],
    queryFn: () => ClientService.getClients(),
  });
};

export const useSearchClientsQuery = (query: string) => {
  return useQuery({
    queryKey: ['clientsSearch', query],
    queryFn: () => ClientService.searchClients(query),
    enabled: true, // we want it to fetch always, query can be empty
  });
};

export const useCreateClientMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newClient: Omit<Client, 'id'>) => ClientService.createClient(newClient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
};
