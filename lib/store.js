import { create } from "zustand";

export const useOrder = create((set) => ({
  items: {}, // { itemId: quantity }
  add: (id) => set((s) => ({ items: { ...s.items, [id]: (s.items[id] || 0) + 1 } })),
  remove: (id) =>
    set((s) => {
      const items = { ...s.items, [id]: (s.items[id] || 0) - 1 };
      if (items[id] <= 0) delete items[id];
      return { items };
    }),
  clear: () => set({ items: {} }),
}));
