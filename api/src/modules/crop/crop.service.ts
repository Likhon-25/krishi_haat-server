import Batch from '../batch/batch.model.ts';
import Crop from './crop.model.ts';
import { CROP_CATEGORIES, type CropCategory } from './crop.constants.ts';

type CropData = {
  name: string;
  category: CropCategory;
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
  const crop = await Crop.findById(id);

  if (!crop) {
    return { deleted: false, message: 'Crop not found' };
  }

  // The crop entries are the fixed category list; they cannot be removed.
  if ((CROP_CATEGORIES as readonly string[]).includes(crop.name)) {
    return {
      deleted: false,
      message: 'Crop categories cannot be deleted. Deactivate it instead.',
    };
  }

  const batch = await Batch.exists({ cropId: id });

  if (batch) {
    return { deleted: false, message: 'Crop is used by existing batches' };
  }

  await Crop.findByIdAndDelete(id);

  return { deleted: true, crop };
}
