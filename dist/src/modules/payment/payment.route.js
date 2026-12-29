import express from 'express';
import Stripe from 'stripe';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { verifyRole } from '../../middlewares/verifyRole.js';
import Batch from '../batch/batch.model.js';
import Order from '../order/order.model.js';
import Payment from './payment.model.js';
import { getPaymentsByBuyer } from './payment.service.js';
const paymentRouter = express.Router();
function getStripeClient() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
        return null;
    }
    return new Stripe(secretKey);
}
paymentRouter.get('/my', verifyToken, verifyRole('user'), (req, res, next) => {
    void getPaymentsByBuyer(req, res).catch(next);
});
paymentRouter.post('/checkout', verifyToken, verifyRole('user'), async (req, res) => {
    try {
        const email = res.locals.email;
        if (!email) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const { orderId } = (req.body ?? {});
        if (!orderId) {
            res.status(400).json({ message: 'orderId is required' });
            return;
        }
        const order = await Order.findById(orderId);
        if (!order || order.buyerEmail !== email) {
            res.status(404).json({ message: 'Order not found' });
            return;
        }
        if (order.paymentStatus !== 'unpaid') {
            res.status(400).json({ message: 'This order is already paid' });
            return;
        }
        const stripe = getStripeClient();
        if (!stripe) {
            res.status(500).json({ message: 'Stripe configuration error' });
            return;
        }
        const clientUrl = (process.env.CLIENT_URL ||
            process.env.NEXT_PUBLIC_APP_URL ||
            'http://localhost:3000').replace(/\/$/, '');
        const deliveryCharge = order.deliveryCharge ?? 0;
        const lineItems = [
            {
                price_data: {
                    currency: 'bdt',
                    unit_amount: Math.round(order.pricePerKg * 100),
                    product_data: {
                        name: order.batchTitle,
                        description: `${order.cropName} from ${order.farmName}`,
                    },
                },
                quantity: order.quantityKg,
            },
        ];
        if (deliveryCharge > 0) {
            lineItems.push({
                price_data: {
                    currency: 'bdt',
                    unit_amount: Math.round(deliveryCharge * 100),
                    product_data: {
                        name: 'Delivery Charge',
                        description: `Delivery to ${order.deliveryDistrict}`,
                    },
                },
                quantity: 1,
            });
        }
        const session = await stripe.checkout.sessions.create({
            mode: 'payment',
            customer_email: email,
            line_items: lineItems,
            success_url: `${clientUrl}/payment/success?order=${order._id}&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${clientUrl}/payment/cancel?order=${order._id}`,
            metadata: {
                orderId: String(order._id),
                tranId: order.tranId,
            },
        });
        res.status(200).json({ url: session.url });
    }
    catch (error) {
        console.error('Stripe checkout failed:', error);
        const message = error instanceof Error
            ? error.message
            : 'Failed to create checkout session';
        res.status(500).json({ message });
    }
});
paymentRouter.post('/verify', verifyToken, verifyRole('user'), async (req, res) => {
    try {
        const email = res.locals.email;
        if (!email) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const { orderId, sessionId } = (req.body ?? {});
        if (!orderId || !sessionId) {
            res
                .status(400)
                .json({ message: 'orderId and sessionId are required' });
            return;
        }
        const order = await Order.findById(orderId);
        if (!order || order.buyerEmail !== email) {
            res.status(404).json({ message: 'Order not found' });
            return;
        }
        if (order.paymentStatus === 'paid') {
            const existingPayment = await Payment.findOne({ tranId: order.tranId });
            res.status(200).json({
                order,
                payment: existingPayment,
                alreadyPaid: true,
            });
            return;
        }
        const stripe = getStripeClient();
        if (!stripe) {
            res.status(500).json({ message: 'Stripe configuration error' });
            return;
        }
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.metadata?.orderId !== String(order._id) ||
            session.payment_status !== 'paid') {
            res.status(400).json({ message: 'Payment has not been completed yet' });
            return;
        }
        const updatedBatch = await Batch.findOneAndUpdate({
            _id: order.batchId,
            status: 'open',
            availableKg: { $gte: order.quantityKg },
        }, { $inc: { availableKg: -order.quantityKg } }, { new: true });
        order.paymentStatus = updatedBatch ? 'paid' : 'refund_pending';
        order.status = updatedBatch ? 'confirmed' : 'cancelled';
        await order.save();
        const valId = typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.id;
        let payment = await Payment.findOne({ tranId: order.tranId });
        if (!payment) {
            payment = await Payment.create({
                orderId: order._id,
                batchId: order.batchId,
                tranId: order.tranId,
                valId,
                amount: order.totalAmount,
                currency: 'BDT',
                status: 'VALID',
                cardType: 'Stripe',
                buyerEmail: order.buyerEmail,
                operatorEmail: order.operatorEmail,
                cropName: order.cropName,
            });
        }
        if (!updatedBatch) {
            res.status(409).json({
                message: 'Stock changed while your payment was processing. A refund has been flagged for this order.',
                order,
                payment,
            });
            return;
        }
        res.status(200).json({
            order,
            payment,
            alreadyPaid: false,
        });
    }
    catch (error) {
        console.error('Payment verification failed:', error);
        const message = error instanceof Error ? error.message : 'Failed to verify payment';
        res.status(500).json({ message });
    }
});
export default paymentRouter;
