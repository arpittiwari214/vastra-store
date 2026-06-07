export interface CalculationItem {
  price: number;
  quantity: number;
  gstRate: number;
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  discount: number;
  gstIncluded: number;
  grandTotal: number;
}

export const SHIPPING_FEE = 99;
export const FREE_SHIPPING_THRESHOLD = 2999;

/**
 * Centralized calculation service.
 * Server becomes the source of truth for all these calculations.
 * Client-side totals from Zustand should be ignored by the backend.
 */
export function calculateOrderTotals(items: CalculationItem[], couponDiscount: number = 0): OrderTotals {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const shipping = subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD ? SHIPPING_FEE : 0;
  
  const discount = couponDiscount;
  
  // Extract GST component from inclusive price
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
}
