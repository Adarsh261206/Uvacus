import { create } from "zustand";

export interface Recipient {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  programId?: string | null;
  giftPreference?: string;
}

interface RecipientState {
  recipients: Recipient[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  init: () => Promise<void>;
  addRecipient: (r: Omit<Recipient, "id">) => Recipient;
  updateRecipient: (id: string, data: Partial<Omit<Recipient, "id">>) => void;
  removeRecipient: (id: string) => void;
  removeRecipients: (ids: string[]) => void;
}

export const useRecipientStore = create<RecipientState>((set, get) => ({
  recipients: [],
  loading: false,
  loaded: false,
  error: null,
  init: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/recipients");
      if (!res.ok) throw new Error("Failed to fetch recipients");
      const data = (await res.json()) as Recipient[];
      set({ recipients: data, loaded: true });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Failed to fetch recipients" });
    } finally {
      set({ loading: false });
    }
  },
  addRecipient: (r) => {
    const recipient: Recipient = { ...r, id: `rec-${Date.now()}` };
    set((s) => ({ recipients: [...s.recipients, recipient] }));
    return recipient;
  },
  updateRecipient: (id, data) =>
    set((s) => ({
      recipients: s.recipients.map((r) => (r.id === id ? { ...r, ...data } : r)),
    })),
  removeRecipient: (id) => set((s) => ({ recipients: s.recipients.filter((r) => r.id !== id) })),
  removeRecipients: (ids) => set((s) => ({ recipients: s.recipients.filter((r) => !ids.includes(r.id)) })),
}));
