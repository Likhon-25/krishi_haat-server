import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import {
  createCropHandler,
  deleteCropHandler,
  getCrop,
  getCropBatchesHandler,
  listCrops,
  updateCropHandler,
} from './crop.controller.ts';

const cropRouter = express.Router();

cropRouter.get('/', listCrops);
cropRouter.get('/:id', getCrop);
cropRouter.get('/:id/batches', getCropBatchesHandler);
cropRouter.post('/', verifyToken, verifyRole('admin'), createCropHandler);
cropRouter.patch('/:id', verifyToken, verifyRole('admin'), updateCropHandler);
cropRouter.delete('/:id', verifyToken, verifyRole('admin'), deleteCropHandler);

export default cropRouter;
