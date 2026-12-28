import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyOperator } from '../../middlewares/verifyOperator.ts';
import { getOperatorStatsHandler } from './operator.controller.ts';

const operatorRouter = express.Router();

operatorRouter.get('/stats', verifyToken, verifyOperator, getOperatorStatsHandler);

export default operatorRouter;
