import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyOperator } from '../../middlewares/verifyOperator.ts';
import {
  createBatchHandler,
  deleteBatchHandler,
  getBatch,
  getBatchOrdersHandler,
  getMyBatchesHandler,
  listBatches,
  updateBatchHandler,
  updateBatchStatusHandler,
  uploadBatchImageHandler,
} from './batch.controller.ts';

const batchRouter = express.Router();

batchRouter.get('/', listBatches);
batchRouter.get('/my', verifyToken, verifyOperator, getMyBatchesHandler);
batchRouter.post(
  '/upload',
  verifyToken,
  verifyOperator,
  express.raw({ type: 'image/*', limit: '8mb' }),
  uploadBatchImageHandler,
);
batchRouter.get('/:id', getBatch);
batchRouter.get(
  '/:id/orders',
  verifyToken,
  verifyOperator,
  getBatchOrdersHandler,
);
batchRouter.post('/', verifyToken, verifyOperator, createBatchHandler);
batchRouter.patch('/:id', verifyToken, verifyOperator, updateBatchHandler);
batchRouter.delete('/:id', verifyToken, verifyOperator, deleteBatchHandler);
batchRouter.patch(
  '/:id/status',
  verifyToken,
  verifyOperator,
  updateBatchStatusHandler,
);

export default batchRouter;
