import type { Types } from 'mongoose';
import Batch from './batch.model.ts';
import Order from '../order/order.model.ts';

type BatchData = {
  cropId: Types.ObjectId | string;
  cropName: string;
  category:
    | 'Fruit'
    | 'Vegetable'
    | 'Rice & Grain'
    | 'Fish'
    | 'Honey & Dairy'
    | 'Spice';
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate: Date | string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge?: number;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
};

export function listOpenBatches() {
  return Batch.find({ status: 'open', availableKg: { $gt: 0 } });
}

export function getBatchById(id: string) {
  return Batch.findById(id);
}

export function createBatch(data: BatchData) {
  return Batch.create({ ...data, availableKg: data.totalKg, status: 'open' });
}

export function updateBatch(id: string, data: Partial<BatchData>) {
  const {
    cropId,
    cropName,
    category,
    title,
    description,
    image,
    district,
    harvestDate,
    totalKg,
    pricePerKg,
    minOrderKg,
    deliveryCharge,
    operatorName,
    operatorEmail,
    farmName,
  } = data;

  return Batch.findByIdAndUpdate(
    id,
    {
      cropId,
      cropName,
      category,
      title,
      description,
      image,
      district,
      harvestDate,
      totalKg,
      pricePerKg,
      minOrderKg,
      deliveryCharge,
      operatorName,
      operatorEmail,
      farmName,
    },
    { new: true },
  );
}

export async function updateBatchStatus(
  id: string,
  status: 'dispatched' | 'delivered' | 'cancelled',
) {
  const allowedFrom: Record<string, ('open' | 'dispatched')[]> = {
    dispatched: ['open'],
    delivered: ['dispatched'],
    cancelled: ['open'],
  };

  const fromStatuses = allowedFrom[status];

  if (!fromStatuses) {
    return null;
  }

  return Batch.findOneAndUpdate(
    { status: { $in: fromStatuses } },
    { status },
    { new: true },
  ).where('_id', id);
}

export async function getOrdersForBatch(batchId: string, operatorEmail: string) {
  const batch = await Batch.findById(batchId);

  if (!batch || batch.operatorEmail !== operatorEmail) {
    return null;
  }

  return Order.find({ batchId });
}
