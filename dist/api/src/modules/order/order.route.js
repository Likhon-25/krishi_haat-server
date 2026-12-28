import express from 'express';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyRole } from '../../middlewares/verifyRole.js';
import { createOrderHandler, getMyOrders, getOrder } from './order.controller.js';
const orderRouter = express.Router();
orderRouter.post('/', verifyToken, verifyRole('user'), createOrderHandler);
orderRouter.get('/my', verifyToken, verifyRole('user'), getMyOrders);
orderRouter.get('/:id', verifyToken, verifyRole('user'), getOrder);
export default orderRouter;
