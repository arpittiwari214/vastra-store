import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { calculateOrderTotals } from '@/lib/checkout/calculations';
import { CreateOrderRequest } from '@/lib/checkout/api-contracts';

export async function POST(request: Request) {
  try {
    const body: CreateOrderRequest = await request.json();
    const { idempotencyKey, formData, items } = body;

    const supabase = createAdminClient();

    // 1. Check idempotency
    const { data: existingOrder } = await supabase
      .from('orders')
      .select('id, order_token')
      .eq('idempotency_key', idempotencyKey)
      .single();

    if (existingOrder) {
      return NextResponse.json({ success: true, orderToken: existingOrder.order_token });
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

      // @ts-ignore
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

    // 4. Create Order in DB (pending_confirmation)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        guest_email: formData.email,
        shipping_address_snapshot: formData,
        status: 'pending_confirmation',
        payment_method: 'cod',
        subtotal: totals.subtotal,
        discount_amount: totals.discount,
        shipping_fee: totals.shipping,
        gst_amount: totals.gstIncluded,
        total_amount: totals.grandTotal,
        idempotency_key: idempotencyKey,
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
      action: 'order_created',
      details: { payment_method: 'cod' }
    });

    // Decrement Inventory
    for (const item of items) {
      if (item.variantId) {
        const { data: inv } = await supabase.from('inventory').select('quantity').eq('variant_id', item.variantId).single();
        if (inv) {
          await supabase.from('inventory').update({ quantity: Math.max(0, inv.quantity - item.quantity) }).eq('variant_id', item.variantId);
        }
      }
    }

    return NextResponse.json({
      success: true,
      orderToken: order.order_token
    });

  } catch (error) {
    console.error('COD Order API Error', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
