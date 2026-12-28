import type { Types } from 'mongoose';
import Batch from '../batch/batch.model.ts';
import Order from './order.model.ts';

type CreateOrderInput = {
  batchId: Types.ObjectId | string;
  quantityKg: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  tranId: string;
};

export function getOrdersByBuyer(email: string) {
  return Order.find({ buyerEmail: email }).sort({ createdAt: -1 });
}

export function getOrderById(id: string) {
  return Order.findById(id);
}

export async function createOrder(input: CreateOrderInput) {
  const {
    batchId,
    quantityKg,
    buyerName,
    buyerEmail,
    buyerPhone,
    deliveryAddress,
    deliveryDistrict,
    tranId,
  } = input;

  const batch = await Batch.findById(batchId);

  if (!batch) {
    return { error: 'Batch not found' };
  }

  if (batch.status !== 'open') {
    return { error: 'Batch is not open' };
  }

  if (new Date(batch.harvestDate).getTime() <= Date.now()) {
    return { error: 'Harvest date has passed' };
  }

  if (!Number.isInteger(quantityKg)) {
    return { error: 'Quantity must be a whole number' };
  }

  if (quantityKg < batch.minOrderKg) {
    return { error: `Minimum order is ${batch.minOrderKg} kg` };
  }

  if (quantityKg > batch.availableKg) {
    return { error: `Only ${batch.availableKg} kg available` };
  }

  const deliveryCharge = batch.deliveryCharge ?? 0;
  const totalAmount = quantityKg * batch.pricePerKg + deliveryCharge;

  const order = await Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName,
    buyerEmail,
    buyerPhone,
    deliveryAddress,
    deliveryDistrict,
    quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge,
    totalAmount,
    status: 'pending',
    paymentStatus: 'unpaid',
    tranId,
  });

  return { order };
}

export function updateOrderStatus(
  id: string,
  status: 'confirmed' | 'dispatched' | 'delivered' | 'failed' | 'cancelled',
) {
  return Order.findByIdAndUpdate(id, { status }, { new: true });
}
