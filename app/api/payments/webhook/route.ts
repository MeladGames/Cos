import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    const userId = paymentIntent.metadata.userId;
    const premiumCoins = parseInt(paymentIntent.metadata.premiumCoins);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          premiumCoins: { increment: premiumCoins },
        },
      });

      await tx.payment.create({
        data: {
          userId,
          stripePaymentId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          premiumCoins,
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      await tx.transaction.create({
        data: {
          userId,
          type: 'PREMIUM_PURCHASE',
          amount: premiumCoins,
          currency: 'PREMIUM',
          description: 'Premium coins purchase',
        },
      });
    });
  }

  return NextResponse.json({ received: true });
}
