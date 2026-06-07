import { z } from 'zod';

// Helper to sanitize Indian phone numbers
const sanitizePhone = (val: string) => {
  return val.replace(/[\s\-]/g, '').replace(/^\+?91/, '');
};

export const checkoutSchema = z.object({
  // Customer Information
  fullName: z.string().min(3, "Full name must be at least 3 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.preprocess(
    (val) => (typeof val === 'string' ? sanitizePhone(val) : val),
    z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number")
  ),
  country: z.string().default("India"),
  
  // Shipping Address
  addressLine1: z.string().min(10, "Please provide a complete street address"),
  addressLine2: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit Indian PIN code"),
  
  // Improvements
  addressType: z.enum(["home", "work"]).default("home"),
  deliveryInstructions: z.string().optional(),
  
  // Payment
  paymentMethod: z.enum(["razorpay", "cod"]).default("razorpay"),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
