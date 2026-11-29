import { create } from 'zustand';

export type ModalType = 'contact-us' | null;

interface AppState {
  activeModal: ModalType;
  heroAnimated: boolean;
}

const initialState: AppState = {
  activeModal: null,
  heroAnimated: false,
};

interface AppActions {
  setHeroAnimated: (heroAnimated: boolean) => void;
  openModal: (modalToOpen: ModalType) => void;
  closeModal: () => void;
}

export const useAppStore = create<AppState & AppActions>((set) => ({
  ...initialState,

  setHeroAnimated: (heroAnimated) => set({ heroAnimated }),
  openModal: (modalToOpen) => set({ activeModal: modalToOpen }),
  closeModal: () => set({ activeModal: null }),
}));
