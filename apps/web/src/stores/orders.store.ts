import { create } from "zustand";

export type OrderStatus = "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED";

export interface Order {
  id: string;
  orderNumber: string;
  programName: string;
  recipientName: string;
  giftName: string;
  status: OrderStatus;
  amount: number;
  createdAt: string;
  deliveredAt?: string | null;
}

interface OrderState {
  orders: Order[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  init: () => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  loading: false,
  loaded: false,
  error: null,
  init: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/orders");
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = (await res.json()) as Array<{
        id: string;
        orderNumber: string;
        status: OrderStatus;
        programName: string;
        recipientName: string;
        productNames: string[];
        total: number;
        deliveredAt: string | null;
        createdAt: string;
      }>;
      set({
        orders: data.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          programName: o.programName,
          recipientName: o.recipientName,
          giftName: o.productNames.join(", "),
          status: o.status,
          amount: o.total,
          createdAt: o.createdAt,
          deliveredAt: o.deliveredAt,
        })),
        loaded: true,
      });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Failed to fetch orders" });
    } finally {
      set({ loading: false });
    }
  },
  updateOrderStatus: async (id, status) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error ?? "Failed to update order");
    }
    set((s) => ({
      orders: s.orders.map((o) =>
        o.id === id
          ? { ...o, status, deliveredAt: status === "DELIVERED" ? new Date().toISOString() : o.deliveredAt }
          : o,
      ),
    }));
  },
}));
