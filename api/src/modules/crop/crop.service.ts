import Batch from '../batch/batch.model.ts';
import Crop from './crop.model.ts';

type CropData = {
  name: string;
  category:
    | 'Fruit'
    | 'Vegetable'
    | 'Rice & Grain'
    | 'Fish'
    | 'Honey & Dairy'
    | 'Spice';
  image?: string;
  season?: string;
  description?: string;
  isActive?: boolean;
};

export function getAllCrops() {
  return Crop.find();
}

export function getCropById(id: string) {
  return Crop.findById(id);
}

export function createCrop(data: CropData) {
  return Crop.create(data);
}

export function updateCrop(id: string, data: Partial<CropData>) {
  return Crop.findByIdAndUpdate(id, data, { new: true });
}

export async function deleteCrop(id: string) {
  const batch = await Batch.exists({ cropId: id });

  if (batch) {
    return { deleted: false, message: 'Crop is used by existing batches' };
  }

  const crop = await Crop.findByIdAndDelete(id);

  if (!crop) {
    return { deleted: false, message: 'Crop not found' };
  }

  return { deleted: true, crop };
}
