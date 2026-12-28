import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import { getMyProfile, updateMyProfile } from './user.controller.ts';

const userRouter = express.Router();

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

export default userRouter;
