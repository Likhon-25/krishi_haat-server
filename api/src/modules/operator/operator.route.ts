import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import { getOperatorStatsHandler } from './operator.controller.ts';

const operatorRouter = express.Router();

operatorRouter.get(
  '/stats',
  verifyToken,
  verifyRole('operator'),
  getOperatorStatsHandler,
);

export default operatorRouter;
