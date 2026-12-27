import express from 'express';
import {
  createCropHandler,
  deleteCropHandler,
  getCrop,
  listCrops,
  updateCropHandler,
} from './crop.controller.ts';

const cropRouter = express.Router();

cropRouter.get('/', listCrops);
cropRouter.get('/:id', getCrop);
cropRouter.post('/', createCropHandler);
cropRouter.patch('/:id', updateCropHandler);
cropRouter.delete('/:id', deleteCropHandler);

export default cropRouter;
