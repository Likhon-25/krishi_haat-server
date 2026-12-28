import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyRole } from '../../middlewares/verifyRole.js';
import { getMyProfile, updateMyProfile, getUserStatsHandler } from './user.controller.js';
const userRouter = express.Router();
userRouter.get('/me', verifyToken, verifyRole('user', 'operator', 'admin'), getMyProfile);
userRouter.patch('/me', verifyToken, verifyRole('user', 'operator', 'admin'), updateMyProfile);
userRouter.get('/stats', verifyToken, verifyRole('user', 'operator', 'admin'), getUserStatsHandler);
export default userRouter;
