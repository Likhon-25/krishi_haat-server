import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import { verifyOperator } from '../../middlewares/verifyOperator.ts';
import {
  harvestAssistantHandler,
  operatorHelperHandler,
  storageTipsHandler,
} from './ai.controller.ts';

const aiRouter = express.Router();

// Buyer features: only signed-in users with the buyer ("user") role may spend
// Gemini quota on these endpoints.
aiRouter.post(
  '/assistant',
  verifyToken,
  verifyRole('user'),
  harvestAssistantHandler,
);
aiRouter.post(
  '/storage-tips',
  verifyToken,
  verifyRole('user'),
  storageTipsHandler,
);
aiRouter.post(
  '/operator-helper',
  verifyToken,
  verifyOperator,
  operatorHelperHandler,
);

export default aiRouter;
