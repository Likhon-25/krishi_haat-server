import type { NextFunction, Request, Response } from 'express';
import User from '../modules/user/user.model.ts';

export async function verifyOperator(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const email = res.locals.email as string | undefined;

  if (!email) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  if (user.role !== 'operator') {
    res.status(403).json({ message: 'Forbidden' });
    return;
  }

  if (user.isVerified !== true) {
    res.status(403).json({ message: 'Operator not verified' });
    return;
  }

  next();
}
