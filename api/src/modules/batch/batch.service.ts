import Batch from './batch.model.ts';
import Crop from '../crop/crop.model.ts';
import { isCropCategory } from '../crop/crop.constants.ts';
import Order from '../order/order.model.ts';
import User from '../user/user.model.ts';

export type UpdateBatchData = {
  cropId?: string;
  title?: string;
  description?: string;
  image?: string;
  district?: string;
  harvestDate?: Date | string;
  totalKg?: number | string;
  pricePerKg?: number | string;
  minOrderKg?: number | string;
  deliveryCharge?: number | string | null;
};

export type CreateBatchData = {
  cropId: string;
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate?: Date | string | null;
  totalKg: number | string;
  pricePerKg: number | string;
  minOrderKg: number | string;
  deliveryCharge?: number | string | null;
  operatorEmail: string;
};

export class BatchValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BatchValidationError';
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function toNumber(value: unknown): number {
  if (value === undefined || value === null) {
    return Number.NaN;
  }

  if (typeof value === 'string' && value.trim() === '') {
    return Number.NaN;
  }

  return Number(value);
}

export type OpenBatchQuery = {
  search?: string;
  category?: string;
  district?: string;
  sort?: string;
  page?: number;
  limit?: number;
  inStock?: boolean;
};

export type OpenBatchListResult = {
  batches: Awaited<ReturnType<typeof Batch.find>>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const ALLOWED_SORTS: Record<string, Record<string, 1 | -1>> = {
  price_asc: { pricePerKg: 1, createdAt: -1 },
  price_desc: { pricePerKg: -1, createdAt: -1 },
  harvest_asc: { harvestDate: 1, createdAt: -1 },
  latest: { createdAt: -1 },
};

export async function listOpenBatches(
  query: OpenBatchQuery = {},
): Promise<OpenBatchListResult> {
  const filter: Record<string, unknown> = {
    status: 'open',
  };

  // The public /batches page shows every open batch, including sold-out ones.
  // The home page requests inStock=true so it only features orderable harvests.
  if (query.inStock) {
    filter.availableKg = { $gt: 0 };
  }

  const search = query.search?.trim();
  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ title: pattern }, { cropName: pattern }];
  }

  const category = query.category?.trim();
  if (category) {
    filter.category = category;
  }

  const district = query.district?.trim();
  if (district) {
    filter.district = district;
  }

  const sortKey = query.sort?.trim() ?? '';
  const sort = ALLOWED_SORTS[sortKey] ?? ALLOWED_SORTS.harvest_asc;

  const limit = Math.min(Math.max(Math.trunc(query.limit ?? 9) || 9, 1), 50);
  const page = Math.max(Math.trunc(query.page ?? 1) || 1, 1);
  const skip = (page - 1) * limit;

  const [batches, total] = await Promise.all([
    // Public listing: never expose the operator's email address.
    Batch.find(filter).select('-operatorEmail').sort(sort).skip(skip).limit(limit),
    Batch.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    batches,
    total,
    page,
    limit,
    totalPages,
  };
}

export function listBatchesByOperator(operatorEmail: string) {
  return Batch.find({ operatorEmail });
}

export function getBatchByOperator(id: string, operatorEmail: string) {
  return Batch.findOne({ _id: id, operatorEmail });
}

// Public batch details: omit the operator's email address (PII).
export async function getBatchById(id: string) {
  return Batch.findById(id).select('-operatorEmail');
}

export async function createBatch(data: CreateBatchData) {
  const cropId = typeof data.cropId === 'string' ? data.cropId.trim() : '';

  if (!cropId) {
    throw new BatchValidationError('Please select a crop');
  }

  let crop;
  try {
    crop = await Crop.findById(cropId);
  } catch {
    throw new BatchValidationError('Selected crop is invalid');
  }

  if (!crop) {
    throw new BatchValidationError('Selected crop was not found');
  }

  // Only the fixed category entries are valid; product names belong in the title.
  if (!isCropCategory(crop.name) || crop.name !== crop.category) {
    throw new BatchValidationError(
      'Selected crop is invalid. Choose one of the crop categories instead.',
    );
  }

  if (crop.isActive === false) {
    throw new BatchValidationError('Selected crop is inactive');
  }

  // Operator details always come from the logged-in account, never the request body.
  const operator = await User.findOne({ email: data.operatorEmail });
  if (!operator) {
    throw new BatchValidationError('Operator account not found');
  }

  const operatorName = (operator.name ?? '').trim();
  const farmName = (operator.farmName ?? '').trim();

  if (!operatorName) {
    throw new BatchValidationError('Operator name is missing from your profile');
  }

  if (!farmName) {
    throw new BatchValidationError(
      'Farm name is missing from your profile. Please update your profile first.',
    );
  }

  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title) {
    throw new BatchValidationError('Title is required');
  }

  const district =
    typeof data.district === 'string' ? data.district.trim() : '';
  if (!district) {
    throw new BatchValidationError('District is required');
  }

  const totalKg = toNumber(data.totalKg);
  if (!Number.isFinite(totalKg) || totalKg <= 0) {
    throw new BatchValidationError('Total Kg must be a positive number');
  }

  const pricePerKg = toNumber(data.pricePerKg);
  if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
    throw new BatchValidationError('Price per Kg must be a positive number');
  }

  const minOrderKg = toNumber(data.minOrderKg);
  if (!Number.isFinite(minOrderKg) || minOrderKg <= 0) {
    throw new BatchValidationError('Minimum Order must be a positive number');
  }

  if (minOrderKg > totalKg) {
    throw new BatchValidationError(
      'Minimum Order cannot be greater than Total Kg',
    );
  }

  const deliveryCharge = toNumber(data.deliveryCharge ?? 0);
  if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) {
    throw new BatchValidationError(
      'Delivery Charge must be a non-negative number',
    );
  }

  const harvestDate =
    data.harvestDate === undefined ||
    data.harvestDate === null ||
    data.harvestDate === ''
      ? new Date(Number.NaN)
      : new Date(data.harvestDate);

  if (Number.isNaN(harvestDate.getTime())) {
    throw new BatchValidationError('Harvest date is required');
  }

  if (harvestDate.getTime() <= Date.now()) {
    throw new BatchValidationError('Harvest date must be a future date');
  }

  return Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title,
    description: data.description,
    image: data.image,
    district,
    harvestDate,
    totalKg,
    availableKg: totalKg,
    pricePerKg,
    minOrderKg,
    deliveryCharge,
    status: 'open',
    operatorName,
    operatorEmail: operator.email,
    farmName,
  });
}

export async function updateBatchByOperator(
  id: string,
  operatorEmail: string,
  data: UpdateBatchData,
) {
  const batch = await Batch.findById(id);

  if (!batch || batch.operatorEmail !== operatorEmail) {
    return { error: 'not_found' as const };
  }

  if (batch.status !== 'open') {
    return { error: 'not_open' as const };
  }

  const soldKg = batch.totalKg - batch.availableKg;
  const update: Record<string, unknown> = {};
  let nextTotalKg = batch.totalKg;
  let nextMinOrderKg = batch.minOrderKg;

  if (data.totalKg !== undefined) {
    const parsedTotalKg = toNumber(data.totalKg);

    if (!Number.isFinite(parsedTotalKg) || parsedTotalKg <= 0) {
      return { error: 'invalid_total' as const };
    }

    if (parsedTotalKg < soldKg) {
      return { error: 'total_below_sold' as const };
    }

    nextTotalKg = parsedTotalKg;
    update.totalKg = nextTotalKg;

    if (parsedTotalKg !== batch.totalKg) {
      update.availableKg = nextTotalKg - soldKg;
    }
  }

  if (data.minOrderKg !== undefined) {
    const parsedMinOrderKg = toNumber(data.minOrderKg);

    if (!Number.isFinite(parsedMinOrderKg) || parsedMinOrderKg <= 0) {
      return { error: 'invalid_min_order' as const };
    }

    nextMinOrderKg = parsedMinOrderKg;
    update.minOrderKg = nextMinOrderKg;
  }

  if (nextMinOrderKg > nextTotalKg) {
    return { error: 'min_above_total' as const };
  }

  if (data.pricePerKg !== undefined) {
    const parsedPricePerKg = toNumber(data.pricePerKg);

    if (!Number.isFinite(parsedPricePerKg) || parsedPricePerKg <= 0) {
      return { error: 'invalid_price' as const };
    }

    update.pricePerKg = parsedPricePerKg;
  }

  if (data.deliveryCharge !== undefined) {
    const parsedDeliveryCharge = toNumber(data.deliveryCharge);

    if (
      !Number.isFinite(parsedDeliveryCharge) ||
      parsedDeliveryCharge < 0
    ) {
      return { error: 'invalid_delivery_charge' as const };
    }

    update.deliveryCharge = parsedDeliveryCharge;
  }

  if (data.title !== undefined) {
    const title = typeof data.title === 'string' ? data.title.trim() : '';

    if (!title) {
      return { error: 'invalid_title' as const };
    }

    update.title = title;
  }

  if (data.description !== undefined) {
    update.description = data.description;
  }

  if (data.image !== undefined) {
    update.image = data.image;
  }

  if (data.district !== undefined) {
    const district =
      typeof data.district === 'string' ? data.district.trim() : '';

    if (!district) {
      return { error: 'invalid_district' as const };
    }

    update.district = district;
  }

  if (data.harvestDate !== undefined) {
    const harvestDate = new Date(data.harvestDate);

    if (Number.isNaN(harvestDate.getTime())) {
      return { error: 'invalid_harvest_date' as const };
    }

    update.harvestDate = harvestDate;
  }

  if (data.cropId !== undefined) {
    const cropId = typeof data.cropId === 'string' ? data.cropId.trim() : '';

    if (!cropId) {
      return { error: 'invalid_crop' as const };
    }

    let crop;
    try {
      crop = await Crop.findById(cropId);
    } catch {
      return { error: 'invalid_crop' as const };
    }

    if (!crop) {
      return { error: 'invalid_crop' as const };
    }

    if (!isCropCategory(crop.name) || crop.name !== crop.category) {
      return { error: 'invalid_crop' as const };
    }

    const isSameCrop = String(crop._id) === String(batch.cropId);
    if (!isSameCrop && crop.isActive === false) {
      return { error: 'inactive_crop' as const };
    }

    update.cropId = crop._id;
    update.cropName = crop.name;
    update.category = crop.category;
  }

  const updated =
    Object.keys(update).length > 0
      ? await Batch.findByIdAndUpdate(id, update, {
          new: true,
          runValidators: true,
        })
      : batch;

  return { batch: updated };
}

export async function deleteBatchByOperator(id: string, operatorEmail: string) {
  const batch = await Batch.findById(id);

  if (!batch || batch.operatorEmail !== operatorEmail) {
    return { error: 'not_found' as const };
  }

  const order = await Order.findOne({
    batchId: id,
    status: { $in: ['confirmed', 'dispatched', 'delivered'] },
  });

  if (order) {
    return { error: 'has_orders' as const };
  }

  const deleted = await Batch.findByIdAndDelete(id);

  if (!deleted) {
    return { error: 'not_found' as const };
  }

  return { deleted: true as const };
}

export async function updateBatchStatusByOperator(
  id: string,
  operatorEmail: string,
  status: 'dispatched' | 'delivered' | 'cancelled',
) {
  const batch = await Batch.findById(id);

  if (!batch || batch.operatorEmail !== operatorEmail) {
    return { error: 'not_found' as const };
  }

  const allowedFrom: Record<string, string[]> = {
    dispatched: ['open'],
    delivered: ['dispatched'],
    cancelled: ['open'],
  };

  const fromStatuses = allowedFrom[status];

  if (!fromStatuses || !fromStatuses.includes(batch.status)) {
    return { error: 'invalid' as const };
  }

  batch.status = status;
  await batch.save();

  if (status === 'cancelled') {
    await Order.updateMany(
      { batchId: id, status: 'confirmed' },
      { $set: { status: 'cancelled', paymentStatus: 'refund_pending' } },
    );
  } else if (status === 'delivered') {
    await Order.updateMany(
      { batchId: id, status: { $in: ['confirmed', 'dispatched'] } },
      { $set: { status: 'delivered' } },
    );
  } else {
    await Order.updateMany(
      { batchId: id, status: 'confirmed' },
      { $set: { status: 'dispatched' } },
    );
  }

  return { batch };
}

export function getOrdersForBatch(batchId: string, operatorEmail: string) {
  return Batch.findById(batchId).then((batch) => {
    if (!batch || batch.operatorEmail !== operatorEmail) {
      return null;
    }

    return Order.find({ batchId }).sort({ createdAt: -1 });
  });
}
