import type { Request, Response } from 'express';
import {
  createBatch,
  getBatchById,
  getOrdersForBatch,
  listOpenBatches,
  updateBatch,
  updateBatchStatus,
} from './batch.service.ts';

export async function listBatches(req: Request, res: Response) {
  const batches = await listOpenBatches();
  res.status(200).json(batches);
}

export async function getBatch(req: Request, res: Response) {
  const id = req.params.id as string;
  const batch = await getBatchById(id);

  if (!batch) {
    res.status(404).json({ message: 'Batch not found' });
    return;
  }

  res.status(200).json(batch);
}

export async function createBatchHandler(req: Request, res: Response) {
  const batch = await createBatch(req.body);
  res.status(201).json(batch);
}

export async function updateBatchHandler(req: Request, res: Response) {
  const id = req.params.id as string;
  const batch = await updateBatch(id, req.body);

  if (!batch) {
    res.status(404).json({ message: 'Batch not found' });
    return;
  }

  res.status(200).json(batch);
}

export async function updateBatchStatusHandler(req: Request, res: Response) {
  const id = req.params.id as string;
  const batch = await updateBatchStatus(id, req.body.status);

  if (!batch) {
    res.status(400).json({ message: 'Invalid status change' });
    return;
  }

  res.status(200).json(batch);
}

export async function getBatchOrdersHandler(req: Request, res: Response) {
  const id = req.params.id as string;
  const operatorEmail = res.locals.email as string;
  const orders = await getOrdersForBatch(id, operatorEmail);

  if (!orders) {
    res.status(404).json({ message: 'Batch not found' });
    return;
  }

  res.status(200).json(orders);
}
