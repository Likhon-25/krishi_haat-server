import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyRole } from '../../middlewares/verifyRole.js';
import { getOperatorStatsHandler } from './operator.controller.js';
const operatorRouter = express.Router();
operatorRouter.get('/stats', verifyToken, verifyRole('operator'), getOperatorStatsHandler);
export default operatorRouter;
