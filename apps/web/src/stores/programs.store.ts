import { create } from "zustand";

export type ProgramStatus = "Draft" | "Active" | "In Progress" | "Completed" | "Cancelled";

export const programStatusToDb: Record<ProgramStatus, string> = {
  Draft: "DRAFT",
  Active: "ACTIVE",
  "In Progress": "IN_PROGRESS",
  Completed: "COMPLETED",
  Cancelled: "CANCELLED",
};

export const dbToProgramStatus = (db: string): ProgramStatus => {
  switch (db) {
    case "DRAFT":
      return "Draft";
    case "ACTIVE":
      return "Active";
    case "IN_PROGRESS":
      return "In Progress";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Draft";
  }
};

export interface Program {
  id: string;
  name: string;
  description: string;
  recipients: number;
  giftsDelivered: number;
  budget: number;
  status: ProgramStatus;
  createdAt: string;
}

interface ProgramState {
  programs: Program[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  init: () => Promise<void>;
  addProgram: (program: Omit<Program, "id" | "createdAt" | "giftsDelivered">) => Program;
  updateProgram: (id: string, data: Partial<Omit<Program, "id" | "createdAt">>) => void;
  deleteProgram: (id: string) => void;
  deletePrograms: (ids: string[]) => void;
}

export const useProgramStore = create<ProgramState>((set, get) => ({
  programs: [],
  loading: false,
  loaded: false,
  error: null,
  init: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/programs");
      if (!res.ok) throw new Error("Failed to fetch programs");
      const data = (await res.json()) as Array<{
        id: string;
        name: string;
        description: string;
        status: string;
        budget: number;
        recipientCount: number;
        orderCount: number;
        createdAt: string;
      }>;
      set({
        programs: data.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          recipients: p.recipientCount,
          giftsDelivered: p.orderCount,
          budget: p.budget,
          status: dbToProgramStatus(p.status),
          createdAt: p.createdAt,
        })),
        loaded: true,
      });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Failed to fetch programs" });
    } finally {
      set({ loading: false });
    }
  },
  addProgram: (program) => {
    const newProgram: Program = {
      ...program,
      id: `prog-${Date.now()}`,
      giftsDelivered: 0,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ programs: [newProgram, ...state.programs] }));
    return newProgram;
  },
  updateProgram: (id, data) =>
    set((state) => ({
      programs: state.programs.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),
  deleteProgram: (id) =>
    set((state) => ({
      programs: state.programs.filter((p) => p.id !== id),
    })),
  deletePrograms: (ids) =>
    set((state) => ({
      programs: state.programs.filter((p) => !ids.includes(p.id)),
    })),
}));
