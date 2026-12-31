import { create } from 'zustand';

export type LoaderVariant =
  | 'initial'
  | 'page'
  | 'quote'
  | 'policy'
  | 'claim'
  | 'success'
  | 'dashboard';

export type ThemeMode = 'light' | 'dark';

export interface ToastItem {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

const THEME_KEY = 'quickcover.theme.v1';
const LANG_KEY = 'quickcover.lang.v1';
const RTL_LANGS = new Set(['UR']);

function readInitialLanguage(): string {
  if (typeof window === 'undefined') return 'EN';
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    return saved && /^[A-Z]{2,3}$/.test(saved) ? saved : 'EN';
  } catch {
    return 'EN';
  }
}

function applyLanguageToDom(code: string, rtl?: boolean) {
  if (typeof document === 'undefined') return;
  const upper = code.toUpperCase();
  const isRtl = rtl ?? RTL_LANGS.has(upper);
  document.documentElement.lang = upper.toLowerCase();
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
}

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyThemeToDom(next: ThemeMode) {
  if (typeof document === 'undefined') return;
  const run = () => {
    document.documentElement.classList.toggle('dark', next === 'dark');
    document.documentElement.style.colorScheme = next;
  };

  // Use native View Transitions circular wipe when available and reduced-motion is off.
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const docAny = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!reduced && typeof docAny.startViewTransition === 'function') {
    docAny.startViewTransition(run);
  } else {
    run();
  }
}

interface UiState {
  theme: ThemeMode;
  languageCode: string;
  loaderActive: boolean;
  loaderVariant: LoaderVariant;
  loaderMessage: string | null;
  loaderProgress: number | null;
  intendedRedirect: string | null;
  toasts: ToastItem[];
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguageCode: (code: string, rtl?: boolean) => void;
  showLoader: (variant: LoaderVariant, message?: string | null, progress?: number | null) => void;
  hideLoader: () => void;
  setIntendedRedirect: (hash: string | null) => void;
  pushToast: (tone: ToastItem['tone'], message: string) => void;
  dismissToast: (id: string) => void;
}

const initialLanguageCode = readInitialLanguage();
if (typeof document !== 'undefined') {
  applyLanguageToDom(initialLanguageCode);
}

export const useUiStore = create<UiState>((set) => ({
  theme: readInitialTheme(),
  languageCode: initialLanguageCode,
  loaderActive: false,
  loaderVariant: 'page',
  loaderMessage: null,
  loaderProgress: null,
  intendedRedirect: null,
  toasts: [],
  setLanguageCode: (code, rtl) => {
    const upper = code.toUpperCase();
    try {
      window.localStorage.setItem(LANG_KEY, upper);
    } catch {
      // ignore storage errors
    }
    applyLanguageToDom(upper, rtl);
    set({ languageCode: upper });
  },
  setTheme: (next) => {
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
    applyThemeToDom(next);
    set({ theme: next });
  },
  toggleTheme: () =>
    set((s) => {
      const next: ThemeMode = s.theme === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore storage errors
      }
      applyThemeToDom(next);
      return { theme: next };
    }),
  showLoader: (variant, message = null, progress = null) =>
    set({ loaderActive: true, loaderVariant: variant, loaderMessage: message, loaderProgress: progress }),
  hideLoader: () => set({ loaderActive: false, loaderMessage: null, loaderProgress: null }),
  setIntendedRedirect: (hash) => set({ intendedRedirect: hash }),
  pushToast: (tone, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, tone, message }] }));
    // Only auto-dismiss non-critical toasts; keep error toasts persistent until user dismisses.
    if (tone !== 'error') {
      window.setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, 4200);
    }
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
