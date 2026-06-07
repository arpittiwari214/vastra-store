import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import * as Sentry from '@sentry/nextjs';

// We must use the service role key to bypass RLS for webhook updates
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get('x-razorpay-signature');
    if (!signature) {
      return NextResponse.json({ error: 'Missing Razorpay signature' }, { status: 400 });
    }

    const rawBody = await req.text();
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      Sentry.captureException(new Error('RAZORPAY_WEBHOOK_SECRET is missing'));
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }

    // Verify Signature
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      Sentry.captureMessage('Invalid Razorpay Webhook Signature', 'warning');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const eventId = req.headers.get('x-razorpay-event-id') || payload.payment?.entity?.id || crypto.randomUUID();
    const eventType = payload.event;

    // 1. Idempotency Check
    const { error: insertError } = await supabaseAdmin
      .from('payment_events')
      .insert({
        event_id: eventId,
        event_type: eventType,
        payload: payload,
        processed_at: new Date().toISOString()
      });

    if (insertError) {
      // 23505 is PostgreSQL unique violation error code
      if (insertError.code === '23505') {
        return NextResponse.json({ status: 'already_processed' }, { status: 200 });
      }
      throw insertError;
    }

    // 2. Process Event
    // We expect the Vastra order ID to be passed in the notes object when creating the Razorpay order
    const vastraOrderId = payload.payload?.payment?.entity?.notes?.order_id || payload.payload?.order?.entity?.receipt;

    if (!vastraOrderId) {
      Sentry.captureMessage(`Webhook received but no vastra order_id found in notes. Event: ${eventId}`, 'info');
      return NextResponse.json({ status: 'ignored_missing_order_id' }, { status: 200 });
    }

    switch (eventType) {
      case 'payment.captured':
      case 'order.paid':
        // Update order status. The DB Trigger 'process_order_inventory' will handle stock deduction.
        await supabaseAdmin
          .from('orders')
          .update({ status: 'confirmed' }) // Wait, is there a 'payment_status'? Oh, the user explicitly asked to use 'orders.status'. Our trigger uses 'confirmed'.
          .eq('id', vastraOrderId)
          .in('status', ['pending_payment', 'pending_confirmation']);
          
        await supabaseAdmin.from('order_audit_logs').insert({
          order_id: vastraOrderId,
          action: 'payment_verified',
          details: { razorpay_event: eventType, payment_id: payload.payload?.payment?.entity?.id }
        });
        break;

      case 'payment.failed':
        await supabaseAdmin
          .from('orders')
          .update({ status: 'cancelled' }) // or you could have a payment_failed status. Let's use cancelled to unlock inventory if it was somehow locked.
          .eq('id', vastraOrderId);
          
        await supabaseAdmin.from('order_audit_logs').insert({
          order_id: vastraOrderId,
          action: 'payment_failed',
          details: { razorpay_event: eventType, reason: payload.payload?.payment?.entity?.error_description }
        });
        break;

      case 'refund.processed':
        // Update order to refunded. The DB Trigger will restore inventory.
        await supabaseAdmin
          .from('orders')
          .update({ status: 'refunded' })
          .eq('id', vastraOrderId);
        break;
        
      default:
        // Ignored event
        break;
    }

    return NextResponse.json({ status: 'processed' }, { status: 200 });

  } catch (error: any) {
    Sentry.captureException(error);
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
