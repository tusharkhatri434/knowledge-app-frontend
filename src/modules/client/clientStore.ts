import { create } from 'zustand';

interface ClientState {
  searchQuery: string;
  selectedClientId: string | null;
  setSearchQuery: (query: string) => void;
  setSelectedClientId: (id: string | null) => void;
}

export const useClientStore = create<ClientState>((set) => ({
  searchQuery: '',
  selectedClientId: null,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedClientId: (selectedClientId) => set({ selectedClientId }),
}));
