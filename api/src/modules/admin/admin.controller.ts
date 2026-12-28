import type { Request, Response } from 'express';
import { verifyUserById } from './admin.service.ts';

export async function verifyUserHandler(req: Request, res: Response) {
  const id = req.params.id as string;
  const isVerified = req.body.isVerified as boolean;

  if (typeof isVerified !== 'boolean') {
    res.status(400).json({ message: 'isVerified must be true or false' });
    return;
  }

  const user = await verifyUserById(id, isVerified);

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.status(200).json(user);
}
