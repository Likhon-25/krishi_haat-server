import express from 'express';
import { createOrderHandler, getMyOrders, getOrder } from './order.controller.ts';

const orderRouter = express.Router();

orderRouter.post('/', createOrderHandler);
orderRouter.get('/my', getMyOrders);
orderRouter.get('/:id', getOrder);

export default orderRouter;
