import Batch from '../batch/batch.model.js';
import Crop from './crop.model.js';
import { CROP_CATEGORIES } from './crop.constants.js';
export function getAllCrops() {
    return Crop.find();
}
export function getCropById(id) {
    return Crop.findById(id);
}
export function createCrop(data) {
    return Crop.create(data);
}
export function updateCrop(id, data) {
    return Crop.findByIdAndUpdate(id, data, { new: true });
}
export async function deleteCrop(id) {
    const crop = await Crop.findById(id);
    if (!crop) {
        return { deleted: false, message: 'Crop not found' };
    }
    // The crop entries are the fixed category list; they cannot be removed.
    if (CROP_CATEGORIES.includes(crop.name)) {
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
