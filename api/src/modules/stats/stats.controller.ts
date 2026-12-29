import type { Request, Response } from 'express';
import { getPublicStats } from './stats.service.ts';

export async function getPublicStatsHandler(req: Request, res: Response) {
  try {
    const stats = await getPublicStats();
    res.status(200).json(stats);
  } catch (error) {
    console.error('Failed to load public stats:', error);
    res.status(500).json({ message: 'Failed to load stats' });
  }
}
