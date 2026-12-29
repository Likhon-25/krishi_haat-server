import Batch from '../batch/batch.model.js';
import { isCropCategory } from './crop.constants.js';
import { createCrop, deleteCrop, getAllCrops, getCropById, updateCrop, } from './crop.service.js';
export async function listCrops(req, res) {
    const crops = await getAllCrops();
    res.status(200).json(crops);
}
export async function getCrop(req, res) {
    const id = req.params.id;
    const crop = await getCropById(id);
    if (!crop) {
        res.status(404).json({ message: 'Crop not found' });
        return;
    }
    res.status(200).json(crop);
}
export async function getCropBatchesHandler(req, res) {
    const cropId = req.params.id;
    const batches = await Batch.find({
        cropId,
        status: 'open',
        availableKg: { $gt: 0 },
    }).sort({ harvestDate: 1 });
    res.status(200).json(batches);
}
function isDuplicateError(error) {
    return (typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000);
}
export async function createCropHandler(req, res) {
    try {
        // The crops collection holds only the fixed category list (name == category).
        // Child crops such as "Potato" or "Mango" are not allowed; the product name
        // goes into the batch title instead.
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        if (!name) {
            res.status(400).json({ message: 'Category name is required' });
            return;
        }
        if (!isCropCategory(name)) {
            res.status(400).json({
                message: 'Crops can only be one of the fixed categories. Choose a category instead of a product name.',
            });
            return;
        }
        if (req.body?.category !== undefined && req.body.category !== name) {
            res.status(400).json({
                message: 'The crop category must match its name',
            });
            return;
        }
        const crop = await createCrop({
            name,
            category: name,
            image: typeof req.body.image === 'string' ? req.body.image.trim() || undefined : undefined,
            season: typeof req.body.season === 'string' ? req.body.season.trim() || undefined : undefined,
            description: typeof req.body.description === 'string'
                ? req.body.description.trim() || undefined
                : undefined,
            isActive: typeof req.body.isActive === 'boolean' ? req.body.isActive : true,
        });
        res.status(201).json(crop);
    }
    catch (error) {
        if (isDuplicateError(error)) {
            res.status(400).json({ message: 'A crop with this name already exists' });
            return;
        }
        res.status(400).json({
            message: error instanceof Error ? error.message : 'Failed to create crop',
        });
    }
}
export async function updateCropHandler(req, res) {
    try {
        const id = req.params.id;
        const existing = await getCropById(id);
        if (!existing) {
            res.status(404).json({ message: 'Crop not found' });
            return;
        }
        if (typeof req.body?.name === 'string' && req.body.name.trim() !== existing.name) {
            res.status(400).json({
                message: 'Category entries cannot be renamed. Create a batch with the right category instead.',
            });
            return;
        }
        if (typeof req.body?.category === 'string' &&
            req.body.category !== existing.category) {
            res.status(400).json({
                message: 'Category entries cannot be moved to another category.',
            });
            return;
        }
        // Only descriptive fields can be edited; name and category are fixed.
        const updates = {};
        if (typeof req.body?.season === 'string') {
            updates.season = req.body.season.trim();
        }
        if (typeof req.body?.image === 'string') {
            updates.image = req.body.image.trim();
        }
        if (typeof req.body?.description === 'string') {
            updates.description = req.body.description.trim();
        }
        if (typeof req.body?.isActive === 'boolean') {
            updates.isActive = req.body.isActive;
        }
        const crop = await updateCrop(id, updates);
        if (!crop) {
            res.status(404).json({ message: 'Crop not found' });
            return;
        }
        res.status(200).json(crop);
    }
    catch (error) {
        if (isDuplicateError(error)) {
            res.status(400).json({ message: 'A crop with this name already exists' });
            return;
        }
        res.status(400).json({
            message: error instanceof Error ? error.message : 'Failed to update crop',
        });
    }
}
export async function deleteCropHandler(req, res) {
    const id = req.params.id;
    const result = await deleteCrop(id);
    if (result.deleted) {
        res.status(200).json({ message: 'Crop deleted' });
        return;
    }
    if ('message' in result && result.message === 'Crop not found') {
        res.status(404).json({ message: 'Crop not found' });
        return;
    }
    res.status(400).json({
        message: 'message' in result ? result.message : 'Crop is used by existing batches',
    });
}
