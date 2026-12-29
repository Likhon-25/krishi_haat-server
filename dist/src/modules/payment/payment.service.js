import Payment from './payment.model.js';
export async function getPaymentsByBuyer(_req, res) {
    const email = res.locals.email;
    if (!email) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    const payments = await Payment.find({ buyerEmail: email })
        .sort({ createdAt: -1 })
        .lean();
    res.status(200).json(payments);
}
