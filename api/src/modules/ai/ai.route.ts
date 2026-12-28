import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyOperator } from '../../middlewares/verifyOperator.ts';
import {
  harvestAssistantHandler,
  operatorHelperHandler,
  storageTipsHandler,
} from './ai.controller.ts';

const aiRouter = express.Router();

aiRouter.post('/assistant', harvestAssistantHandler);
aiRouter.post('/storage-tips', storageTipsHandler);
aiRouter.post(
  '/operator-helper',
  verifyToken,
  verifyOperator,
  operatorHelperHandler,
);

export default aiRouter;
