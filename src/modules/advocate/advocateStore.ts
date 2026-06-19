import { create } from 'zustand';

interface AdvocateFilters {
  court?: string;
  practiceArea?: string;
  location?: string;
  rating?: number;
  search?: string;
}

interface AdvocateState {
  filters: AdvocateFilters;
  setFilters: (filters: AdvocateFilters) => void;
  resetFilters: () => void;
}

const defaultFilters: AdvocateFilters = {
  court: undefined,
  practiceArea: undefined,
  location: undefined,
  rating: undefined,
  search: '',
};

export const useAdvocateStore = create<AdvocateState>((set) => ({
  filters: defaultFilters,
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: defaultFilters }),
}));
