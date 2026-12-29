import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyRole } from '../../middlewares/verifyRole.js';
import { verifyOperator } from '../../middlewares/verifyOperator.js';
import { harvestAssistantHandler, operatorHelperHandler, storageTipsHandler, } from './ai.controller.js';
const aiRouter = express.Router();
// Buyer features: only signed-in users with the buyer ("user") role may spend
// Gemini quota on these endpoints.
aiRouter.post('/assistant', verifyToken, verifyRole('user'), harvestAssistantHandler);
aiRouter.post('/storage-tips', verifyToken, verifyRole('user'), storageTipsHandler);
aiRouter.post('/operator-helper', verifyToken, verifyOperator, operatorHelperHandler);
export default aiRouter;
