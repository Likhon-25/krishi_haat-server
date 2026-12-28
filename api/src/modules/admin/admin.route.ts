import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import { verifyUserHandler } from './admin.controller.ts';

const adminRouter = express.Router();

adminRouter.patch(
  '/users/:id/verify',
  verifyToken,
  verifyRole('admin'),
  verifyUserHandler,
);

export default adminRouter;
