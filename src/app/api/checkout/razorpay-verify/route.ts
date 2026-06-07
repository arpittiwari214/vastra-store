import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { verifyRazorpaySignature } from '@/lib/checkout/payment';
import { RazorpayVerifyRequest } from '@/lib/checkout/api-contracts';
import { trackCheckoutCompleted } from '@/lib/analytics'; // Normally used on client, but we can log it here

export async function POST(request: Request) {
  try {
    const body: RazorpayVerifyRequest = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    const supabase = createAdminClient();

    // 1. Verify Signature
    const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!isValid) {
      // Log failure
      const { data: payRef } = await supabase.from('payments').select('order_id').eq('razorpay_order_id', razorpay_order_id).single();
      if (payRef) {
        await supabase.from('order_audit_logs').insert({ order_id: payRef.order_id, action: 'payment_failed', details: { reason: 'Invalid signature' } });
      }
      return NextResponse.json({ success: false, message: 'Invalid payment signature' }, { status: 400 });
    }

    // 2. Get Order by Razorpay Order ID
    const { data: payment } = await supabase
      .from('payments')
      .select('order_id, orders(order_token)')
      .eq('razorpay_order_id', razorpay_order_id)
      .single();

    if (!payment) {
      return NextResponse.json({ success: false, message: 'Payment record not found' }, { status: 404 });
    }

    const orderId = payment.order_id;
    // @ts-ignore
    const orderToken = payment.orders?.order_token;

    // 3. Update Order and Payment Status
    await supabase.from('orders').update({ status: 'payment_confirmed' }).eq('id', orderId);
    await supabase.from('payments').update({ 
      razorpay_payment_id, 
      razorpay_signature, 
      status: 'captured' 
    }).eq('order_id', orderId);

    // 4. Update Inventory
    const { data: orderItems } = await supabase.from('order_items').select('variant_id, quantity').eq('order_id', orderId);
    if (orderItems) {
      for (const item of orderItems) {
        if (item.variant_id) {
          // Decrement stock using RPC or direct update. For V1 we do direct read/write or a decrement.
          // Ideally an RPC `decrement_inventory` would be safer for concurrency.
          // We'll read and update here as a placeholder for the RPC.
          const { data: inv } = await supabase.from('inventory').select('quantity').eq('variant_id', item.variant_id).single();
          if (inv) {
            await supabase.from('inventory').update({ quantity: Math.max(0, inv.quantity - item.quantity) }).eq('variant_id', item.variant_id);
          }
        }
      }
    }

    // 5. Audit Log
    await supabase.from('order_audit_logs').insert({
      order_id: orderId,
      action: 'payment_verified'
    });

    return NextResponse.json({
      success: true,
      orderToken
    });

  } catch (error) {
    console.error('Razorpay Verify API Error', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
