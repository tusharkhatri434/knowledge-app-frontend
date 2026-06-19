import { create } from 'zustand';

interface CaseDraft {
  stNumber: string;
  cnrNumber: string;
  court: string;
  policeStation: string;
  acts: string[];
  plaintiff: string;
  defendants: string[];
  hearingDate: string;
  smsNumber: string;
  clientId: string | null;
}

interface CaseState {
  draft: CaseDraft;
  tempLinkedClientName: string | null;
  updateDraft: (fields: Partial<CaseDraft>) => void;
  setLinkedClient: (clientId: string | null, clientName: string | null) => void;
  resetDraft: () => void;
}

const initialDraft: CaseDraft = {
  stNumber: '',
  cnrNumber: '',
  court: '',
  policeStation: '',
  acts: [],
  plaintiff: '',
  defendants: [''],
  hearingDate: '',
  smsNumber: '',
  clientId: null,
};

export const useCaseStore = create<CaseState>((set) => ({
  draft: initialDraft,
  tempLinkedClientName: null,
  updateDraft: (fields) => set((state) => ({ draft: { ...state.draft, ...fields } })),
  setLinkedClient: (clientId, clientName) => set((state) => ({
    draft: { ...state.draft, clientId },
    tempLinkedClientName: clientName,
  })),
  resetDraft: () => set({ draft: initialDraft, tempLinkedClientName: null }),
}));
