import type { NextFunction, Request, Response } from 'express';
import User from '../modules/user/user.model.ts';

export function verifyRole(...allowedRoles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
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

    if (!allowedRoles.includes(user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }

    next();
  };
}
