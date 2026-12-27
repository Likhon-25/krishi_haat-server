import express from 'express';
import {
  createBatchHandler,
  getBatch,
  listBatches,
  updateBatchHandler,
  updateBatchStatusHandler,
} from './batch.controller.ts';

const batchRouter = express.Router();

batchRouter.get('/', listBatches);
batchRouter.get('/:id', getBatch);
batchRouter.post('/', createBatchHandler);
batchRouter.patch('/:id', updateBatchHandler);
batchRouter.patch('/:id/status', updateBatchStatusHandler);

export default batchRouter;
