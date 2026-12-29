import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import {
  getMyProfile,
  updateMyProfile,
  getUserStatsHandler,
  uploadProfileImageHandler,
} from './user.controller.ts';

const userRouter = express.Router();

userRouter.post(
  '/upload',
  verifyToken,
  verifyRole('user', 'operator', 'admin'),
  express.raw({ type: 'image/*', limit: '8mb' }),
  uploadProfileImageHandler,
);

userRouter.get(
  '/me',
  verifyToken,
  verifyRole('user', 'operator', 'admin'),
  getMyProfile,
);
userRouter.patch(
  '/me',
  verifyToken,
  verifyRole('user', 'operator', 'admin'),
  updateMyProfile,
);
userRouter.get(
  '/stats',
  verifyToken,
  verifyRole('user', 'operator', 'admin'),
  getUserStatsHandler,
);

export default userRouter;
