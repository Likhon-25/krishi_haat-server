import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyOperator } from '../../middlewares/verifyOperator.ts';
import Batch from './batch.model.ts';
import {
  createBatchHandler,
  getBatch,
  getBatchOrdersHandler,
  listBatches,
  updateBatchHandler,
  updateBatchStatusHandler,
} from './batch.controller.ts';

const batchRouter = express.Router();

batchRouter.get('/', listBatches);
batchRouter.get(
  '/my',
  verifyToken,
  verifyOperator,
  async (req, res) => {
    const batches = await Batch.find({ operatorEmail: res.locals.email });
    res.status(200).json(batches);
  },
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
batchRouter.patch(
  '/:id/status',
  verifyToken,
  verifyOperator,
  updateBatchStatusHandler,
);

export default batchRouter;
