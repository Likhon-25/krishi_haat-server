import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import {
  getAdminStatsHandler,
  listAllBatchesHandler,
  listAllPaymentsHandler,
  listUsersHandler,
  verifyUserHandler,
} from './admin.controller.ts';

const adminRouter = express.Router();

adminRouter.use(verifyToken, verifyRole('admin'));

adminRouter.get('/stats', getAdminStatsHandler);
adminRouter.get('/users', listUsersHandler);
adminRouter.patch('/users/:id/verify', verifyUserHandler);
adminRouter.get('/batches', listAllBatchesHandler);
adminRouter.get('/payments', listAllPaymentsHandler);

export default adminRouter;
