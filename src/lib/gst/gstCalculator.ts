/**
 * GST Calculator for Indian E-Commerce
 * 
 * GST slab for textiles (as per Indian tax law):
 * - Up to ₹1,000 per piece: 5% GST
 * - Above ₹1,000 per piece: 12% GST
 */

export function getGSTRate(price: number): number {
  return price <= 1000 ? 5 : 12;
}

export function calculateGST(price: number, quantity: number = 1) {
  const rate = getGSTRate(price);
  const totalPrice = price * quantity;
  const priceExGST = totalPrice / (1 + rate / 100);
  const gstAmount = totalPrice - priceExGST;

  return {
    rate,
    amount: parseFloat(gstAmount.toFixed(2)),
    priceExGST: parseFloat(priceExGST.toFixed(2)),
    priceIncGST: totalPrice,
  };
}

export function formatGSTBreakdown(price: number, quantity: number = 1) {
  const gst = calculateGST(price, quantity);
  return {
    ...gst,
    cgst: parseFloat((gst.amount / 2).toFixed(2)),
    sgst: parseFloat((gst.amount / 2).toFixed(2)),
  };
}
