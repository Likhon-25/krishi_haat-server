import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyOperator } from '../../middlewares/verifyOperator.js';
import { harvestAssistantHandler, operatorHelperHandler, storageTipsHandler, } from './ai.controller.js';
const aiRouter = express.Router();
aiRouter.post('/assistant', harvestAssistantHandler);
aiRouter.post('/storage-tips', storageTipsHandler);
aiRouter.post('/operator-helper', verifyToken, verifyOperator, operatorHelperHandler);
export default aiRouter;
