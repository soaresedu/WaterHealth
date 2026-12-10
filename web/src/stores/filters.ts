import { create } from 'zustand';

interface FiltersState {
  rioId: string;
  dataInicio: string;
  dataFim: string;
  setRioId: (id: string) => void;
  setPeriodo: (inicio: string, fim: string) => void;
}

export const useFilters = create<FiltersState>((set) => ({
  rioId: '',
  dataInicio: '',
  dataFim: '',
  setRioId: (rioId) => set({ rioId }),
  setPeriodo: (dataInicio, dataFim) => set({ dataInicio, dataFim }),
}));
