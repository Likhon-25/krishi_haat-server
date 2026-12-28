import type { Request, Response } from 'express';
import {
  getAdminStats,
  listAllBatches,
  listAllPayments,
  listAllUsers,
  verifyUserById,
} from './admin.service.ts';

export async function verifyUserHandler(req: Request, res: Response) {
  const id = req.params.id as string;
  const isVerified = req.body.isVerified as boolean;

  if (typeof isVerified !== 'boolean') {
    res.status(400).json({ message: 'isVerified must be true or false' });
    return;
  }

  try {
    const user = await verifyUserById(id, isVerified);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json(user);
  } catch {
    res.status(404).json({ message: 'User not found' });
  }
}

export async function getAdminStatsHandler(_req: Request, res: Response) {
  try {
    const stats = await getAdminStats();
    res.status(200).json(stats);
  } catch (error) {
    console.error('Admin stats failed:', error);
    res.status(500).json({ message: 'Failed to load admin analytics' });
  }
}

export async function listUsersHandler(req: Request, res: Response) {
  try {
    const role =
      typeof req.query.role === 'string' ? req.query.role.trim() : undefined;
    const users = await listAllUsers(role);
    res.status(200).json(users);
  } catch (error) {
    console.error('List users failed:', error);
    res.status(500).json({ message: 'Failed to load users' });
  }
}

export async function listAllBatchesHandler(req: Request, res: Response) {
  try {
    const status =
      typeof req.query.status === 'string'
        ? req.query.status.trim()
        : undefined;
    const batches = await listAllBatches(status);
    res.status(200).json(batches);
  } catch (error) {
    console.error('List admin batches failed:', error);
    res.status(500).json({ message: 'Failed to load batches' });
  }
}

export async function listAllPaymentsHandler(req: Request, res: Response) {
  try {
    const status =
      typeof req.query.status === 'string'
        ? req.query.status.trim()
        : undefined;
    const result = await listAllPayments(status);
    res.status(200).json(result);
  } catch (error) {
    console.error('List admin payments failed:', error);
    res.status(500).json({ message: 'Failed to load transactions' });
  }
}
