import type { Request, Response } from 'express';
import { findUserByEmail, updateUserProfile, getUserStats } from './user.service.ts';

export async function getMyProfile(req: Request, res: Response) {
  const email = res.locals.email as string | undefined;

  if (!email) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const user = await findUserByEmail(email);

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.status(200).json(user);
}

export async function getUserStatsHandler(req: Request, res: Response) {
  const buyerEmail = res.locals.email as string;
  const stats = await getUserStats(buyerEmail);
  res.status(200).json(stats);
}

export async function updateMyProfile(req: Request, res: Response) {
  const email = res.locals.email as string | undefined;

  if (!email) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const user = await updateUserProfile(email, req.body);

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.status(200).json(user);
}