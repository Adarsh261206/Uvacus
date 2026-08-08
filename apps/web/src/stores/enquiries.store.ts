import { create } from "zustand";

export type EnquiryStatus = "New" | "Contacted" | "Quoted" | "Closed";

export interface Enquiry {
  id: string;
  productId: string;
  productName: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  quantity: number;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

interface EnquiryState {
  enquiries: Enquiry[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  init: () => Promise<void>;
  addEnquiry: (e: Omit<Enquiry, "id" | "createdAt" | "status">) => Promise<Enquiry>;
  updateStatus: (id: string, status: EnquiryStatus) => Promise<void>;
  removeEnquiry: (id: string) => Promise<void>;
}

export const useEnquiryStore = create<EnquiryState>((set, get) => ({
  enquiries: [],
  loaded: false,
  loading: false,
  error: null,

  init: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/enquiries");
      if (!res.ok) throw new Error("Failed to load enquiries");
      const data: Enquiry[] = await res.json();
      set({ enquiries: data, loaded: true, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as Error).message });
    }
  },

  addEnquiry: async (data) => {
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to submit enquiry" }));
      throw new Error(err.error ?? "Failed to submit enquiry");
    }
    const enquiry: Enquiry = await res.json();
    set((s) => ({ enquiries: [enquiry, ...s.enquiries] }));
    return enquiry;
  },

  updateStatus: async (id, status) => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to update status" }));
      throw new Error(err.error ?? "Failed to update status");
    }
    set((s) => ({
      enquiries: s.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
    }));
  },

  removeEnquiry: async (id) => {
    const res = await fetch(`/api/enquiries/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to delete enquiry" }));
      throw new Error(err.error ?? "Failed to delete enquiry");
    }
    set((s) => ({
      enquiries: s.enquiries.filter((e) => e.id !== id),
    }));
  },
}));
