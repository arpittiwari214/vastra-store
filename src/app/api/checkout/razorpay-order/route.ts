import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { razorpay } from '@/lib/checkout/payment';
import { calculateOrderTotals } from '@/lib/checkout/calculations';
import { RazorpayOrderRequest } from '@/lib/checkout/api-contracts';

export async function POST(request: Request) {
  try {
    const body: RazorpayOrderRequest = await request.json();
    const { idempotencyKey, formData, items } = body;

    const supabase = createAdminClient();

    // 1. Check idempotency
    const { data: existingOrder } = await supabase
      .from('orders')
      .select('id, order_token')
      .eq('idempotency_key', idempotencyKey)
      .single();

    if (existingOrder) {
      return NextResponse.json({ success: false, message: 'Duplicate order request.' }, { status: 409 });
    }

    // 2. Fetch products and verify inventory
    const productIds = items.map(i => i.productId);
    const { data: products } = await supabase
      .from('products')
      .select('id, price, gst_rate, variants:product_variants(id, price_adjustment, inventory(quantity))')
      .in('id', productIds);

    if (!products) {
      return NextResponse.json({ success: false, message: 'Products not found' }, { status: 400 });
    }

    const calculationItems = [];
    
    for (const item of items) {
      const product = products.find(p => p.id === item.productId);
      if (!product) return NextResponse.json({ success: false, message: `Product ${item.productId} invalid` }, { status: 400 });
      
      const variant = product.variants.find((v: any) => v.id === item.variantId);
      if (!variant) return NextResponse.json({ success: false, message: `Variant ${item.variantId} invalid` }, { status: 400 });

      // @ts-ignore - nested inventory relation
      const availableStock = variant.inventory?.quantity || 0;
      if (availableStock < item.quantity) {
        return NextResponse.json({ 
          success: false, 
          message: `Insufficient stock for product.`,
          failedItems: [{ productId: item.productId, requested: item.quantity, available: availableStock }]
        }, { status: 409 });
      }

      calculationItems.push({
        price: Number(product.price) + Number(variant.price_adjustment),
        quantity: item.quantity,
        gstRate: Number(product.gst_rate)
      });
    }

    // 3. Recalculate Totals
    const totals = calculateOrderTotals(calculationItems);

    // 4. Create Order in DB (pending_payment)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        guest_email: formData.email,
        shipping_address_snapshot: formData,
        status: 'pending_payment',
        payment_method: 'razorpay',
        subtotal: totals.subtotal,
        discount_amount: totals.discount,
        shipping_fee: totals.shipping,
        gst_amount: totals.gstIncluded,
        total_amount: totals.grandTotal,
        idempotency_key: idempotencyKey,
        expires_at: new Date(Date.now() + 30 * 60000).toISOString() // 30 mins
      })
      .select()
      .single();

    if (orderError || !order) {
      console.error('Order Creation Error', orderError);
      return NextResponse.json({ success: false, message: 'Failed to create order' }, { status: 500 });
    }

    // Insert Order Items
    const orderItemsToInsert = items.map((item, index) => ({
      order_id: order.id,
      product_id: item.productId,
      variant_id: item.variantId,
      quantity: item.quantity,
      unit_price: calculationItems[index].price,
      total_price: calculationItems[index].price * item.quantity
    }));
    await supabase.from('order_items').insert(orderItemsToInsert);

    // Insert Audit Log
    await supabase.from('order_audit_logs').insert({
      order_id: order.id,
      action: 'payment_initiated'
    });

    // 5. Create Razorpay Order
    const rpOrder = await razorpay.orders.create({
      amount: Math.round(totals.grandTotal * 100), // in paise
      currency: 'INR',
      receipt: order.id,
      notes: { idempotencyKey }
    });

    // 6. Insert Payments row
    await supabase.from('payments').insert({
      order_id: order.id,
      razorpay_order_id: rpOrder.id,
      amount: totals.grandTotal,
      status: 'pending'
    });

    return NextResponse.json({
      success: true,
      razorpayOrderId: rpOrder.id,
      amount: totals.grandTotal,
      currency: 'INR'
    });

  } catch (error) {
    console.error('Razorpay Order API Error', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
