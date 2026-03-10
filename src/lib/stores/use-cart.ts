import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type Product } from '@/api/products';

import { _storage } from '../storage';

export type CartItem = {
  product: Product;
  quantity: number;
};

export type AdminCart = {
  adminId: string;
  adminName: string;
  items: CartItem[];
};

interface CartState {
  carts: Record<string, AdminCart>;
  addItem: (adminId: string, adminName: string, product: Product) => void;
  removeItem: (adminId: string, productId: string) => void;
  updateQuantity: (
    adminId: string,
    productId: string,
    quantity: number
  ) => void;
  clearCart: (adminId: string) => void;
  getCartItems: (adminId: string) => CartItem[];
  getTotalItems: (adminId: string) => number;
  getTotalPrice: (adminId: string) => number;
  getAllCarts: () => AdminCart[];
}

const storage = _storage('cart-storage');

export const useCart = create<CartState>()(
  persist(
    // eslint-disable-next-line max-lines-per-function
    (set, get) => ({
      carts: {},
      addItem: (adminId, adminName, product) => {
        const carts = get().carts;
        const cart = carts[adminId] || { adminId, adminName, items: [] };
        const existingItem = cart.items.find(
          (item) => item.product.id === product.id
        );

        if (existingItem) {
          set({
            carts: {
              ...carts,
              [adminId]: {
                ...cart,
                items: cart.items.map((item) =>
                  item.product.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
                ),
              },
            },
          });
        } else {
          set({
            carts: {
              ...carts,
              [adminId]: {
                ...cart,
                items: [...cart.items, { product, quantity: 1 }],
              },
            },
          });
        }
      },
      removeItem: (adminId, productId) => {
        const carts = get().carts;
        const cart = carts[adminId];
        if (!cart) return;

        set({
          carts: {
            ...carts,
            [adminId]: {
              ...cart,
              items: cart.items.filter((item) => item.product.id !== productId),
            },
          },
        });
      },
      updateQuantity: (adminId, productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(adminId, productId);
          return;
        }

        const carts = get().carts;
        const cart = carts[adminId];
        if (!cart) return;

        set({
          carts: {
            ...carts,
            [adminId]: {
              ...cart,
              items: cart.items.map((item) =>
                item.product.id === productId ? { ...item, quantity } : item
              ),
            },
          },
        });
      },
      clearCart: (adminId) => {
        const carts = get().carts;
        const newCarts = { ...carts };
        delete newCarts[adminId];
        set({ carts: newCarts });
      },
      getCartItems: (adminId) => {
        return get().carts[adminId]?.items || [];
      },
      getTotalItems: (adminId) => {
        const cart = get().carts[adminId];
        if (!cart) return 0;
        return cart.items.reduce((total, item) => total + item.quantity, 0);
      },
      getTotalPrice: (adminId) => {
        const cart = get().carts[adminId];
        if (!cart) return 0;
        return cart.items.reduce(
          (total, item) => total + item.product.price * item.quantity,
          0
        );
      },
      getAllCarts: () => {
        return Object.values(get().carts).filter(
          (cart) => cart.items.length > 0
        );
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => storage),
    }
  )
);
