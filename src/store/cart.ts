import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  cartItemId: string; // Unique ID for the cart line item (UUID)
  productId: string;
  variantId?: string;
  name: string;
  slug: string;
  color?: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  imageUrl: string;
  gstRate: number;
}

interface CartTotals {
  subtotal: number;
  shipping: number;
  discount: number;
  gstIncluded: number;
  grandTotal: number;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  
  // Actions
  addItem: (item: Omit<CartItem, 'cartItemId'>) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  syncCart: (userId: string) => Promise<void>;
  
  // UI Actions
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  
  // Computed
  getTotals: () => CartTotals;
  getItemCount: () => number;
}

const SHIPPING_FEE = 99;
const FREE_SHIPPING_THRESHOLD = 2999;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      addItem: (newItem) => {
        set((state) => {
          const existingItemIndex = state.items.findIndex(
            (i) => i.productId === newItem.productId && i.variantId === newItem.variantId
          );

          let updatedItems;
          if (existingItemIndex > -1) {
            updatedItems = [...state.items];
            updatedItems[existingItemIndex].quantity += newItem.quantity;
          } else {
            updatedItems = [...state.items, { ...newItem, cartItemId: crypto.randomUUID() }];
          }

          // Background sync
          fetch('/api/cart/sync', {
            method: 'POST',
            body: JSON.stringify({ items: updatedItems }),
            headers: { 'Content-Type': 'application/json' }
          }).catch(console.error);

          return { items: updatedItems, isDrawerOpen: true };
        });
      },

      removeItem: (cartItemId) => {
        set((state) => {
          const updatedItems = state.items.filter((i) => i.cartItemId !== cartItemId);
          
          fetch('/api/cart/sync', {
            method: 'POST',
            body: JSON.stringify({ items: updatedItems }),
            headers: { 'Content-Type': 'application/json' }
          }).catch(console.error);

          return { items: updatedItems };
        });
      },

      updateQuantity: (cartItemId, quantity) => {
        set((state) => {
          const updatedItems = state.items.map((i) => 
            i.cartItemId === cartItemId ? { ...i, quantity: Math.max(1, quantity) } : i
          );

          fetch('/api/cart/sync', {
            method: 'POST',
            body: JSON.stringify({ items: updatedItems }),
            headers: { 'Content-Type': 'application/json' }
          }).catch(console.error);

          return { items: updatedItems };
        });
      },

      clearCart: () => {
        set({ items: [] });
        fetch('/api/cart/sync', {
          method: 'POST',
          body: JSON.stringify({ items: [] }),
          headers: { 'Content-Type': 'application/json' }
        }).catch(console.error);
      },

      syncCart: async (userId: string) => {
        const currentItems = get().items;
        try {
          const res = await fetch('/api/cart/sync', {
            method: 'POST',
            body: JSON.stringify({ items: currentItems, loginSync: true }),
            headers: { 'Content-Type': 'application/json' }
          });
          const data = await res.json();
          if (data.success && data.items) {
            set({ items: data.items });
          }
        } catch (error) {
          console.error("Cart sync failed", error);
        }
      },

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

      getTotals: () => {
        const { items } = get();
        
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Shipping Logic
        const shipping = subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD ? SHIPPING_FEE : 0;
        
        // Placeholder for discounts
        const discount = 0; 
        
        // Assuming price is INCLUSIVE of GST, we calculate how much GST is in the subtotal
        const gstIncluded = items.reduce((sum, item) => {
          const itemTotal = item.price * item.quantity;
          const taxComponent = itemTotal - (itemTotal / (1 + (item.gstRate / 100)));
          return sum + taxComponent;
        }, 0);

        const grandTotal = subtotal + shipping - discount;

        return {
          subtotal,
          shipping,
          discount,
          gstIncluded,
          grandTotal,
        };
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      }
    }),
    {
      name: 'vastra-cart-storage',
      partialize: (state) => ({ items: state.items }), // Only persist items, not drawer state
    }
  )
);
