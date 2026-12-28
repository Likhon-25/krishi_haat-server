import Batch from '../batch/batch.model.js';
import Crop from './crop.model.js';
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
