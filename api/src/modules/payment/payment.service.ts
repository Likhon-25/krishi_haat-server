import type { Request, Response } from 'express';
import Payment from './payment.model.ts';

export async function getPaymentsByBuyer(_req: Request, res: Response) {
  const email = res.locals.email as string | undefined;

  if (!email) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const payments = await Payment.find({ buyerEmail: email })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json(payments);
}