import mongoose from 'mongoose';
const paymentSchema = new mongoose.Schema({
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
    tranId: { type: String, required: true },
    valId: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'BDT' },
    status: { type: String, enum: ['VALID', 'FAILED', 'CANCELLED'], required: true },
    cardType: { type: String },
    buyerEmail: { type: String, required: true },
    operatorEmail: { type: String, required: true },
    cropName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});
const Payment = mongoose.model('Payment', paymentSchema, 'payments');
export default Payment;
