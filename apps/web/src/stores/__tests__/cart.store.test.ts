import { describe, it, expect, beforeEach } from "vitest";

import { useCartStore } from "../cart.store";

const sampleItem = {
  id: "item-1",
  variantId: "var-1",
  productId: "prod-1",
  productName: "Test Product",
  variantName: "Red",
  sku: "SKU-001",
  price: 29.99,
};

describe("CartStore", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it("adds item to cart", () => {
    useCartStore.getState().addItem(sampleItem);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    const first = items[0];
    expect(first?.quantity).toBe(1);
  });

  it("increments quantity when adding duplicate variant", () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().addItem(sampleItem);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    const first = items[0];
    expect(first?.quantity).toBe(2);
  });

  it("removes item by variantId", () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().removeItem("var-1");
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("updates quantity", () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().updateQuantity("var-1", 5);
    const items = useCartStore.getState().items;
    const first = items[0];
    expect(first?.quantity).toBe(5);
  });

  it("removes item when quantity set to 0", () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().updateQuantity("var-1", 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("clears cart", () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().addItem({ ...sampleItem, variantId: "var-2", id: "item-2" });
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("calculates item count", () => {
    useCartStore.getState().addItem(sampleItem);
    useCartStore.getState().addItem({ ...sampleItem, variantId: "var-2", id: "item-2" });
    expect(useCartStore.getState().itemCount()).toBe(2);
  });

  it("calculates subtotal", () => {
    useCartStore.getState().addItem({ ...sampleItem, price: 10 });
    useCartStore.getState().addItem({ ...sampleItem, variantId: "var-2", id: "item-2", price: 20 });
    expect(useCartStore.getState().subtotal()).toBe(30);
  });
});
