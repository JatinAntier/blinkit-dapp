import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartItem {
    productId: string;
    name: string;
    image: string;
    price: string;
    quantity: number;
    stock: number;
    vendorId: string;
    vendorName: string;
}

interface CartStore {
    items: CartItem[];
    addItem: (item: CartItem) => void;
    removeItem: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    getTotalAmount: () => bigint;
    getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (item) => {
                set((state) => {
                    const existingItem = state.items.find((i) => i.productId === item.productId);

                    if (existingItem) {
                        return {
                            items: state.items.map((i) =>
                                i.productId === item.productId
                                    ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) }
                                    : i
                            ),
                        };
                    }

                    return {
                        items: [...state.items, item],
                    };
                });
            },

            removeItem: (productId) => {
                set((state) => ({
                    items: state.items.filter((i) => i.productId !== productId),
                }));
            },

            updateQuantity: (productId, quantity) => {
                set((state) => ({
                    items: state.items.map((i) =>
                        i.productId === productId
                            ? { ...i, quantity: Math.min(Math.max(1, quantity), i.stock) }
                            : i
                    ),
                }));
            },

            clearCart: () => {
                set({ items: [] });
            },

            getTotalAmount: () => {
                const items = get().items;
                return items.reduce((total, item) => {
                    return total + BigInt(item.price) * BigInt(item.quantity);
                }, BigInt(0));
            },

            getItemCount: () => {
                const items = get().items;
                return items.reduce((count, item) => count + item.quantity, 0);
            },
        }),
        {
            name: "cart-storage",
        }
    )
);
