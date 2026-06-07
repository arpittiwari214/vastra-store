import { CheckoutFormData } from './schema';

// 1. Verify Inventory Contract (Could be merged into razorpay-order)
export interface VerifyInventoryRequest {
  items: Array<{
    productId: string;
    variantId: string;
    quantity: number;
  }>;
}
export interface VerifyInventoryResponse {
  success: boolean;
  message?: string;
  failedItems?: Array<{
    productId: string;
    variantId: string;
    requested: number;
    available: number;
  }>;
}

// 2. Razorpay Order Contract
export interface RazorpayOrderRequest {
  idempotencyKey: string; // Anti-duplicate protection
  formData: CheckoutFormData; // Customer & Shipping info
  items: Array<{
    productId: string;
    variantId: string;
    quantity: number;
  }>;
}
export interface RazorpayOrderResponse {
  success: boolean;
  message?: string;
  razorpayOrderId?: string;
  amount?: number;
  currency?: string;
}

// 3. Razorpay Verify Contract
export interface RazorpayVerifyRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
export interface RazorpayVerifyResponse {
  success: boolean;
  orderToken?: string;
  message?: string;
}

// 4. Create Order Contract (For COD)
export interface CreateOrderRequest {
  idempotencyKey: string;
  formData: CheckoutFormData;
  items: Array<{
    productId: string;
    variantId: string;
    quantity: number;
  }>;
}
export interface CreateOrderResponse {
  success: boolean;
  orderToken?: string;
  message?: string;
}
