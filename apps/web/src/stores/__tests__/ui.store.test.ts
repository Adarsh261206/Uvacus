import { describe, it, expect, beforeEach, vi } from "vitest";

import { useUIStore } from "../ui.store";

describe("UIStore", () => {
  beforeEach(() => {
    useUIStore.setState({ sidebarOpen: false, toasts: [], theme: "light" });
  });

  it("toggles sidebar", () => {
    expect(useUIStore.getState().sidebarOpen).toBe(false);
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(true);
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(false);
  });

  it("sets sidebar open", () => {
    useUIStore.getState().setSidebarOpen(true);
    expect(useUIStore.getState().sidebarOpen).toBe(true);
  });

  it("adds toast", () => {
    useUIStore.getState().addToast({ message: "Hello", variant: "info" });
    const state = useUIStore.getState();
    expect(state.toasts).toHaveLength(1);
    const t = state.toasts[0];
    expect(t?.message).toBe("Hello");
  });

  it("removes toast", () => {
    useUIStore.getState().addToast({ message: "Toast 1", variant: "success" });
    useUIStore.getState().addToast({ message: "Toast 2", variant: "error" });
    const toasts = useUIStore.getState().toasts;
    const first = toasts[0];
    if (first) useUIStore.getState().removeToast(first.id);
    const remaining = useUIStore.getState().toasts;
    expect(remaining).toHaveLength(1);
    const t = remaining[0];
    expect(t?.message).toBe("Toast 2");
  });

  it("auto-removes toast after duration", async () => {
    vi.useFakeTimers();
    useUIStore.getState().addToast({ message: "Auto", variant: "info", duration: 100 });
    expect(useUIStore.getState().toasts).toHaveLength(1);
    vi.advanceTimersByTime(100);
    expect(useUIStore.getState().toasts).toHaveLength(0);
    vi.useRealTimers();
  });
});
