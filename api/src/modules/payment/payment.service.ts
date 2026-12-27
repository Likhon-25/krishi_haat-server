import 'dotenv/config';
import type { Types } from 'mongoose';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

type CheckoutOrder = {
  _id: Types.ObjectId | string;
  totalAmount: number;
  batchTitle: string;
};

export async function createCheckoutSession(order: CheckoutOrder) {
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'bdt',
          unit_amount: order.totalAmount * 100,
          product_data: {
            name: order.batchTitle,
          },
        },
        quantity: 1,
      },
    ],
    success_url: `${process.env.CLIENT_URL}/payment/success`,
    cancel_url: `${process.env.CLIENT_URL}/payment/cancel`,
    metadata: {
      orderId: order._id.toString(),
    },
  });

  return session.url;
}
