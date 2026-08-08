import { useOrderStore, type OrderStatus } from "@/stores/orders.store";
import {
  useProgramStore,
  type ProgramStatus,
  programStatusToDb,
} from "@/stores/programs.store";
import { useRecipientStore, type Recipient } from "@/stores/recipients.store";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  programs: {
    async create(data: { name: string; description: string; recipients: number; budget: number }) {
      const created = await request<{ id: string; name: string; status: string; budget: number; createdAt: string }>(
        "/api/programs",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, status: "DRAFT" }),
        },
      );
      return useProgramStore.getState().addProgram({
        name: created.name,
        description: data.description,
        recipients: data.recipients,
        budget: created.budget,
        status: "Draft",
      });
    },
    async update(id: string, data: { name?: string; description?: string; budget?: number; status?: ProgramStatus }) {
      await request(`/api/programs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          status: data.status ? programStatusToDb[data.status] : undefined,
        }),
      });
      useProgramStore.getState().updateProgram(id, data);
    },
    async delete(id: string) {
      await request(`/api/programs/${id}`, { method: "DELETE" });
      useProgramStore.getState().deleteProgram(id);
    },
    async deleteMany(ids: string[]) {
      await request(`/api/programs/${ids[0] ?? "none"}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      useProgramStore.getState().deletePrograms(ids);
    },
  },
  recipients: {
    async create(data: Omit<Recipient, "id">) {
      const created = await request<Recipient>("/api/recipients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return useRecipientStore.getState().addRecipient(created);
    },
    async update(id: string, data: Partial<Omit<Recipient, "id">>) {
      await request(`/api/recipients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      useRecipientStore.getState().updateRecipient(id, data);
    },
    async delete(id: string) {
      await request(`/api/recipients/${id}`, { method: "DELETE" });
      useRecipientStore.getState().removeRecipient(id);
    },
    async deleteMany(ids: string[]) {
      await request(`/api/recipients/${ids[0] ?? "none"}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      useRecipientStore.getState().removeRecipients(ids);
    },
  },
  orders: {
    async updateStatus(id: string, status: OrderStatus) {
      await useOrderStore.getState().updateOrderStatus(id, status);
    },
  },
};
