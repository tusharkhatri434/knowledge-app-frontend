import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AdvocateService, Advocate } from '../../services/repositories/advocateRepository';

export const useAdvocatesQuery = () => {
  return useQuery({
    queryKey: ['advocates'],
    queryFn: () => AdvocateService.getAdvocates(),
  });
};

export const useAdvocateSearchQuery = (filters: {
  court?: string;
  practiceArea?: string;
  location?: string;
  rating?: number;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['advocatesSearch', filters],
    queryFn: () => AdvocateService.searchAdvocates(filters),
  });
};

export const useRegisterAdvocateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newAdvocate: Omit<Advocate, 'id' | 'rating' | 'experience'>) => 
      AdvocateService.registerAdvocate(newAdvocate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['advocates'] });
    },
  });
};

export const useTemplatesQuery = () => {
  return useQuery({
    queryKey: ['templates'],
    queryFn: () => AdvocateService.getTemplates(),
  });
};

export const useLanguagesQuery = () => {
  return useQuery({
    queryKey: ['languages'],
    queryFn: () => AdvocateService.getLanguages(),
  });
};
