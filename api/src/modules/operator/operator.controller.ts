import type { Request, Response } from 'express';
import { getOperatorStats } from './operator.service.ts';

export async function getOperatorStatsHandler(req: Request, res: Response) {
  const operatorEmail = res.locals.email as string;
  const stats = await getOperatorStats(operatorEmail);
  res.status(200).json(stats);
}
