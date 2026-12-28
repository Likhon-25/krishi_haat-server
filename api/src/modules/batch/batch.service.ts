import type { Types } from 'mongoose';
import Batch from './batch.model.ts';
import Crop from '../crop/crop.model.ts';
import Order from '../order/order.model.ts';

export type CropCategory =
  | 'Fruit'
  | 'Vegetable'
  | 'Rice & Grain'
  | 'Fish'
  | 'Honey & Dairy'
  | 'Spice';

type BatchData = {
  cropId: Types.ObjectId | string;
  cropName: string;
  category: CropCategory;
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

type CreateBatchData = {
  cropName: string;
  category?: CropCategory;
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate?: Date | string | null;
  totalKg: number | string;
  pricePerKg: number | string;
  minOrderKg: number | string;
  deliveryCharge?: number | string | null;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
};

const CROP_CATEGORY_KEYWORDS: {
  category: CropCategory;
  keywords: string[];
}[] = [
  {
    category: 'Fruit',
    keywords: [
      'fruit',
      'aam',
      'mango',
      'banana',
      'lychee',
      'litchi',
      'jackfruit',
      'guava',
      'papaya',
      'pineapple',
      'orange',
      'kamola',
      'apple',
      'grape',
      'watermelon',
      'melon',
      'coconut',
      'date',
      'plum',
      'pear',
      'peach',
      'pomegranate',
      'strawberry',
      'berry',
      'berries',
      'lemon',
      'lime',
      'sapota',
      'starfruit',
      'dragonfruit',
      'dragon fruit',
      'custard apple',
      'wood apple',
      'elephant apple',
      'hog plum',
      'amla',
      'olive',
      'kiwi',
      'cherry',
      'fig',
      'avocado',
      'passionfruit',
      'passion fruit',
      'tangerine',
      'mandarin',
      'pomelo',
      'grapefruit',
      'honeydew',
    ],
  },
  {
    category: 'Rice & Grain',
    keywords: [
      'rice',
      'paddy',
      'grain',
      'wheat',
      'maize',
      'corn',
      'barley',
      'oat',
      'millet',
      'sorghum',
      'quinoa',
      'buckwheat',
      'lentil',
      'pulse',
      'dal',
      'chickpea',
      'gram',
      'mung',
      'masoor',
      'sesame',
      'peanut',
      'groundnut',
      'basmati',
      'chinigura',
      'flour',
    ],
  },
  {
    category: 'Fish',
    keywords: [
      'fish',
      'rui',
      'katla',
      'ilish',
      'hilsa',
      'hilsha',
      'prawn',
      'shrimp',
      'crab',
      'tilapia',
      'pangas',
      'pangash',
      'koi',
      'magur',
      'sing',
      'bata',
      'mola',
      'sardine',
      'mackerel',
      'tuna',
      'salmon',
      'carp',
      'catfish',
      'shellfish',
      'lobster',
      'squid',
    ],
  },
  {
    category: 'Honey & Dairy',
    keywords: [
      'honey',
      'milk',
      'dairy',
      'curd',
      'yogurt',
      'yoghurt',
      'cheese',
      'butter',
      'ghee',
      'cream',
      'paneer',
      'lassi',
      'buttermilk',
      'khoya',
      'condensed milk',
    ],
  },
  {
    category: 'Vegetable',
    keywords: [
      'vegetable',
      'potato',
      'tomato',
      'onion',
      'brinjal',
      'eggplant',
      'aubergine',
      'cucumber',
      'pumpkin',
      'carrot',
      'radish',
      'cabbage',
      'cauliflower',
      'spinach',
      'okra',
      'lady finger',
      'bean',
      'pea',
      'capsicum',
      'bell pepper',
      'gourd',
      'sweet potato',
      'beetroot',
      'beet',
      'turnip',
      'broccoli',
      'lettuce',
      'celery',
      'leek',
      'spring onion',
      'greens',
      'leafy',
    ],
  },
  {
    category: 'Spice',
    keywords: [
      'spice',
      'chili',
      'chilli',
      'chillies',
      'turmeric',
      'cumin',
      'coriander',
      'cardamom',
      'cinnamon',
      'clove',
      'nutmeg',
      'mace',
      'bay leaf',
      'fenugreek',
      'mustard',
      'nigella',
      'kalonji',
      'saffron',
      'paprika',
      'pepper',
      'peppercorn',
      'ginger',
      'garlic',
      'anise',
      'fennel',
      'ajwain',
      'tamarind',
      'asafoetida',
      'oregano',
      'thyme',
      'rosemary',
      'curry leaf',
    ],
  },
];

export class BatchValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BatchValidationError';
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getCategoryFromCropName(cropName: string, existingCrop: any | null): CropCategory {
  // If a crop with this name already exists, always use its stored category
  if (existingCrop && existingCrop.category) {
    return existingCrop.category;
  }

  const normalized = cropName.trim().toLowerCase();

  for (const { category, keywords } of CROP_CATEGORY_KEYWORDS) {
    for (const keyword of keywords) {
      const pattern = new RegExp(
        `\\b${escapeRegExp(keyword)}(?:e|s)?\\b`,
        'i',
      );
      if (pattern.test(normalized)) {
        return category;
      }
    }
  }

  // No keyword matched - category is unknown for a new crop
  throw new BatchValidationError('Category is required for a new crop');
}

function findCropByName(name: string) {
  return Crop.findOne({
    name: { $regex: `^${escapeRegExp(name)}$`, $options: 'i' },
  });
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 11000
  );
}

async function resolveCropByName(rawCropName: unknown) {
  const cropName = typeof rawCropName === 'string' ? rawCropName.trim() : '';

  if (!cropName) {
    throw new BatchValidationError('Crop name is required');
  }

  const existing = await findCropByName(cropName);
  if (existing) {
    return existing;
  }

  // For a new crop, we need to determine the category.
  // If the operator provided a category in the form data, use it.
  // Otherwise, we cannot silently assign 'Fruit' - must ask operator.
  // The caller (createBatch) must provide category when creating a new crop.
  throw new BatchValidationError('Category is required for a new crop');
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
    availableKg: { $gt: 0 },
  };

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
    Batch.find(filter).sort(sort).skip(skip).limit(limit),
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

export async function getBatchById(id: string) {
  return Batch.findById(id);
}

export async function createBatch(data: CreateBatchData) {
  const cropName = data.cropName.trim();

  // Try to find existing crop first
  const existingCrop = await Crop.findOne({ name: new RegExp(`^${escapeRegExp(cropName)}$`, 'i') });

  let crop: any;
  if (existingCrop) {
    if (existingCrop.isActive === false) {
      throw new BatchValidationError('Selected crop is inactive');
    }
    crop = existingCrop;
  } else {
    crop = await Crop.create({
      name: cropName,
      category: data.category || getCategoryFromCropName(cropName, null),
      isActive: true,
    });
  }

  const totalKg = toNumber(data.totalKg);
  const pricePerKg = toNumber(data.pricePerKg);
  const minOrderKg = toNumber(data.minOrderKg);
  const deliveryCharge = toNumber(data.deliveryCharge ?? 0);
  const harvestDate =
    data.harvestDate === undefined ||
    data.harvestDate === null ||
    data.harvestDate === ''
      ? new Date(Number.NaN)
      : new Date(data.harvestDate);

  if (
    Number.isFinite(totalKg) &&
    Number.isFinite(minOrderKg) &&
    minOrderKg > totalKg
  ) {
    throw new BatchValidationError(
      'minOrderKg cannot be greater than totalKg',
    );
  }

  return Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title: data.title,
    description: data.description,
    image: data.image,
    district: data.district,
    harvestDate,
    totalKg,
    availableKg: totalKg,
    pricePerKg,
    minOrderKg,
    deliveryCharge,
    status: 'open',
    operatorName: data.operatorName,
    operatorEmail: data.operatorEmail,
    farmName: data.farmName,
  });
}

export async function updateBatchByOperator(
  id: string,
  operatorEmail: string,
  data: Partial<BatchData>,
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

  if (data.operatorName !== undefined) {
    update.operatorName = data.operatorName;
  }

  if (data.farmName !== undefined) {
    update.farmName = data.farmName;
  }

  if (data.cropName !== undefined) {
    const crop = await resolveCropByName(data.cropName);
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
