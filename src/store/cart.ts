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
          // Check if same product+variant exists
          const existingItemIndex = state.items.findIndex(
            (i) => i.productId === newItem.productId && i.variantId === newItem.variantId
          );

          if (existingItemIndex > -1) {
            // Update quantity
            const updatedItems = [...state.items];
            updatedItems[existingItemIndex].quantity += newItem.quantity;
            return { items: updatedItems, isDrawerOpen: true };
          }

          // Add new item
          return {
            items: [...state.items, { ...newItem, cartItemId: crypto.randomUUID() }],
            isDrawerOpen: true,
          };
        });
      },

      removeItem: (cartItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        }));
      },

      updateQuantity: (cartItemId, quantity) => {
        set((state) => ({
          items: state.items.map((i) => 
            i.cartItemId === cartItemId ? { ...i, quantity: Math.max(1, quantity) } : i
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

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
