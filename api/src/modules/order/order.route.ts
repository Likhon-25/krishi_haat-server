import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.ts';
import { verifyRole } from '../../middlewares/verifyRole.ts';
import { createOrderHandler, getMyOrders, getOrder } from './order.controller.ts';

const orderRouter = express.Router();

orderRouter.post('/', verifyToken, verifyRole('user'), createOrderHandler);
orderRouter.get('/my', verifyToken, verifyRole('user'), getMyOrders);
orderRouter.get('/:id', verifyToken, verifyRole('user'), getOrder);

export default orderRouter;
