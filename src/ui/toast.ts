import { create } from 'zustand';

interface ToastState {
  /** Translation key of the message, with its values */
  message: { key: string; values?: Record<string, unknown>; seq: number } | null;
  show(key: string, values?: Record<string, unknown>): void;
  hide(): void;
}

export const useToast = create<ToastState>()((set, get) => ({
  message: null,
  show: (key, values) => set({ message: { key, values, seq: (get().message?.seq ?? 0) + 1 } }),
  hide: () => set({ message: null }),
}));
