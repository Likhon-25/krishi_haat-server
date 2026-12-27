import type { Request, Response } from 'express';
import { createOrder, getOrderById, getOrdersByBuyer } from './order.service.ts';

export async function createOrderHandler(req: Request, res: Response) {
  const result = await createOrder(req.body);

  if ('error' in result) {
    res
      .status(result.error === 'Batch not found' ? 404 : 400)
      .json({ message: result.error });
    return;
  }

  res.status(201).json(result.order);
}

export async function getMyOrders(req: Request, res: Response) {
  const email = res.locals.email as string | undefined;

  if (!email) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const orders = await getOrdersByBuyer(email);
  res.status(200).json(orders);
}

export async function getOrder(req: Request, res: Response) {
  const id = req.params.id as string;
  const order = await getOrderById(id);

  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return;
  }

  res.status(200).json(order);
}
