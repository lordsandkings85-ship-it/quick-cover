import { create } from 'zustand';

export type LoaderVariant =
  | 'initial'
  | 'page'
  | 'quote'
  | 'policy'
  | 'claim'
  | 'success'
  | 'dashboard';

export interface ToastItem {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface UiState {
  loaderActive: boolean;
  loaderVariant: LoaderVariant;
  loaderMessage: string | null;
  loaderProgress: number | null;
  intendedRedirect: string | null;
  toasts: ToastItem[];
  showLoader: (variant: LoaderVariant, message?: string | null, progress?: number | null) => void;
  hideLoader: () => void;
  setIntendedRedirect: (hash: string | null) => void;
  pushToast: (tone: ToastItem['tone'], message: string) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  loaderActive: false,
  loaderVariant: 'page',
  loaderMessage: null,
  loaderProgress: null,
  intendedRedirect: null,
  toasts: [],
  showLoader: (variant, message = null, progress = null) =>
    set({ loaderActive: true, loaderVariant: variant, loaderMessage: message, loaderProgress: progress }),
  hideLoader: () => set({ loaderActive: false, loaderMessage: null, loaderProgress: null }),
  setIntendedRedirect: (hash) => set({ intendedRedirect: hash }),
  pushToast: (tone, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, tone, message }] }));
    window.setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
