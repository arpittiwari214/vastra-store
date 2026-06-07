/**
 * Analytics wrappers for future GA4 / Facebook Pixel integration.
 */

export const trackCheckoutStarted = (cartTotal: number, itemCount: number) => {
  console.log('[Analytics] checkout_started', { value: cartTotal, items: itemCount });
  // window.gtag('event', 'begin_checkout', { ... })
};

export const trackCheckoutCompleted = (orderId: string, grandTotal: number) => {
  console.log('[Analytics] checkout_completed', { orderId, value: grandTotal });
  // window.gtag('event', 'purchase', { ... })
};

export const trackPaymentFailed = (orderId: string, reason: string) => {
  console.log('[Analytics] payment_failed', { orderId, reason });
  // window.gtag('event', 'payment_failed', { ... })
};
