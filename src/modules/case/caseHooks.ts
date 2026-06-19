import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CaseService, Case } from '../../services/repositories/caseRepository';

export const useCasesQuery = () => {
  return useQuery({
    queryKey: ['cases'],
    queryFn: () => CaseService.getCases(),
  });
};

export const useCaseDetailQuery = (id: string) => {
  return useQuery({
    queryKey: ['case', id],
    queryFn: () => CaseService.getCaseById(id),
    enabled: !!id,
  });
};

export const useCreateCaseMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newCase: Omit<Case, 'id' | 'status'>) => CaseService.createCase(newCase),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['hearings'] });
    },
  });
};

export const useLinkClientMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ caseId, clientId }: { caseId: string; clientId: string }) => 
      CaseService.linkClientToCase(caseId, clientId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      queryClient.invalidateQueries({ queryKey: ['case', data.id] });
    },
  });
};

export const useHearingsQuery = (advocateId: string) => {
  return useQuery({
    queryKey: ['hearings', advocateId],
    queryFn: () => CaseService.getHearingsForAdvocate(advocateId),
    enabled: !!advocateId,
  });
};

export const useCaseHearingsQuery = (caseId: string) => {
  return useQuery({
    queryKey: ['case-hearings', caseId],
    queryFn: () => CaseService.getHearingsForCase(caseId),
    enabled: !!caseId,
  });
};

export const useCourtsQuery = () => {
  return useQuery({
    queryKey: ['courts'],
    queryFn: () => CaseService.getCourtsList(),
  });
};
