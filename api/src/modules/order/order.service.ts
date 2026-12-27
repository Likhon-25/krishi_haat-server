import type { Types } from 'mongoose';
import Order from './order.model.ts';

type OrderData = {
  batchId: Types.ObjectId | string;
  batchTitle: string;
  cropName: string;
  image?: string;
  harvestDate: Date | string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge?: number;
  totalAmount: number;
  status?: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'failed' | 'cancelled';
  paymentStatus?: 'unpaid' | 'paid' | 'refund_pending';
  tranId: string;
};

export function getOrdersByBuyer(email: string) {
  return Order.find({ buyerEmail: email });
}

export function getOrderById(id: string) {
  return Order.findById(id);
}

export function createOrder(data: OrderData) {
  return Order.create(data);
}

export function updateOrderStatus(
  id: string,
  status: 'confirmed' | 'dispatched' | 'delivered' | 'failed' | 'cancelled',
) {
  return Order.findByIdAndUpdate(id, { status }, { new: true });
}
