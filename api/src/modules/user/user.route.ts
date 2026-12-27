import express from 'express';
import { getMyProfile, updateMyProfile } from './user.controller.ts';

const userRouter = express.Router();

userRouter.get('/me', getMyProfile);
userRouter.patch('/me', updateMyProfile);

export default userRouter;
