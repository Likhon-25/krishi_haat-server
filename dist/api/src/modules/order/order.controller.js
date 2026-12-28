import { randomUUID } from 'node:crypto';
import { createOrder, getOrderById, getOrdersByBuyer } from './order.service.js';
export async function createOrderHandler(req, res) {
    const email = res.locals.email;
    if (!email) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    const body = (req.body ?? {});
    const batchId = typeof body.batchId === 'string' ? body.batchId.trim() : '';
    const buyerName = typeof body.buyerName === 'string' ? body.buyerName.trim() : '';
    const buyerPhone = typeof body.buyerPhone === 'string' ? body.buyerPhone.trim() : '';
    const deliveryDistrict = typeof body.deliveryDistrict === 'string'
        ? body.deliveryDistrict.trim()
        : '';
    const deliveryAddress = typeof body.deliveryAddress === 'string'
        ? body.deliveryAddress.trim()
        : '';
    const quantityKg = Number(body.quantityKg);
    if (!batchId) {
        res.status(400).json({ message: 'batchId is required' });
        return;
    }
    if (!buyerName) {
        res.status(400).json({ message: 'Name is required' });
        return;
    }
    if (!buyerPhone) {
        res.status(400).json({ message: 'Phone number is required' });
        return;
    }
    if (!deliveryDistrict) {
        res.status(400).json({ message: 'District is required' });
        return;
    }
    if (!deliveryAddress) {
        res.status(400).json({ message: 'Delivery address is required' });
        return;
    }
    const tranId = typeof body.tranId === 'string' && body.tranId.trim()
        ? body.tranId.trim()
        : `KH-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
    try {
        const result = await createOrder({
            batchId,
            quantityKg,
            buyerName,
            buyerEmail: email,
            buyerPhone,
            deliveryDistrict,
            deliveryAddress,
            tranId,
        });
        if ('error' in result) {
            res
                .status(result.error === 'Batch not found' ? 404 : 400)
                .json({ message: result.error });
            return;
        }
        res.status(201).json(result.order);
    }
    catch (error) {
        console.error('Create order failed:', error);
        res.status(500).json({ message: 'Failed to create order' });
    }
}
export async function getMyOrders(req, res) {
    const email = res.locals.email;
    if (!email) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    const orders = await getOrdersByBuyer(email);
    res.status(200).json(orders);
}
export async function getOrder(req, res) {
    const email = res.locals.email;
    if (!email) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    const id = req.params.id;
    try {
        const order = await getOrderById(id);
        if (!order || order.buyerEmail !== email) {
            res.status(404).json({ message: 'Order not found' });
            return;
        }
        res.status(200).json(order);
    }
    catch {
        res.status(404).json({ message: 'Order not found' });
    }
}
