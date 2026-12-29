import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { BatchValidationError, createBatch, deleteBatchByOperator, getBatchById, getBatchByOperator, getOrdersForBatch, listBatchesByOperator, listOpenBatches, updateBatchByOperator, updateBatchStatusByOperator, } from './batch.service.js';
const uploadsDir = path.resolve(fileURLToPath(new URL('../../../../uploads/batches', import.meta.url)));
const imageExtensions = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
};
export async function uploadBatchImageHandler(req, res) {
    const contentType = (req.headers['content-type'] ?? '')
        .split(';')[0]
        .trim()
        .toLowerCase();
    const extension = imageExtensions[contentType];
    if (!extension) {
        res.status(400).json({
            message: 'Unsupported image type. Use JPEG, PNG, WebP or GIF.',
        });
        return;
    }
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ message: 'Image file is required' });
        return;
    }
    try {
        await mkdir(uploadsDir, { recursive: true });
        const filename = `${randomUUID()}${extension}`;
        await writeFile(path.join(uploadsDir, filename), req.body);
        const imageUrl = `${req.protocol}://${req.get('host')}/uploads/batches/${filename}`;
        res.status(201).json({ image: imageUrl });
    }
    catch (error) {
        console.error('Upload batch image failed:', error);
        res.status(500).json({ message: 'Failed to upload image' });
    }
}
function getQueryString(value) {
    return typeof value === 'string' ? value : undefined;
}
function getQueryPositiveInt(value, fallback) {
    if (typeof value !== 'string') {
        return fallback;
    }
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
export async function listBatches(req, res) {
    try {
        const result = await listOpenBatches({
            search: getQueryString(req.query.search),
            category: getQueryString(req.query.category),
            district: getQueryString(req.query.district),
            sort: getQueryString(req.query.sort),
            page: getQueryPositiveInt(req.query.page, 1),
            limit: getQueryPositiveInt(req.query.limit, 9),
            inStock: getQueryString(req.query.inStock) === 'true',
        });
        res.status(200).json(result);
    }
    catch (error) {
        console.error('List batches failed:', error);
        res.status(500).json({ message: 'Failed to load harvest batches' });
    }
}
export async function getMyBatchesHandler(req, res) {
    const operatorEmail = res.locals.email;
    const batches = await listBatchesByOperator(operatorEmail);
    res.status(200).json(batches);
}
export async function getBatch(req, res) {
    const id = req.params.id;
    try {
        const batch = await getBatchById(id);
        if (!batch) {
            res.status(404).json({ message: 'Batch not found' });
            return;
        }
        res.status(200).json(batch);
    }
    catch {
        res.status(404).json({ message: 'Batch not found' });
    }
}
// Only these fields may come from the client. Operator details (name, email,
// farm name) are never accepted from the request body.
const EDITABLE_BATCH_FIELDS = [
    'cropId',
    'title',
    'description',
    'image',
    'district',
    'harvestDate',
    'totalKg',
    'pricePerKg',
    'minOrderKg',
    'deliveryCharge',
];
function pickBatchFields(body) {
    const source = (body ?? {});
    const picked = {};
    for (const key of EDITABLE_BATCH_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
            picked[key] = source[key];
        }
    }
    return picked;
}
function isBatchInputError(error) {
    return (error instanceof BatchValidationError ||
        error instanceof mongoose.Error.ValidationError ||
        error instanceof mongoose.Error.CastError);
}
export async function createBatchHandler(req, res) {
    try {
        const batch = await createBatch({
            ...pickBatchFields(req.body),
            operatorEmail: res.locals.email,
        });
        res.status(201).json(batch);
    }
    catch (error) {
        if (error instanceof BatchValidationError) {
            res.status(400).json({ message: error.message });
            return;
        }
        console.error('Create batch failed:', error);
        if (isBatchInputError(error)) {
            res.status(400).json({
                message: 'Invalid batch data',
                detail: error.message,
            });
            return;
        }
        res.status(500).json({ message: 'Failed to create batch' });
    }
}
export async function updateBatchHandler(req, res) {
    const id = req.params.id;
    const operatorEmail = res.locals.email;
    try {
        const result = await updateBatchByOperator(id, operatorEmail, pickBatchFields(req.body));
        if ('error' in result) {
            if (result.error === 'not_found') {
                res.status(404).json({ message: 'Batch not found' });
                return;
            }
            if (result.error === 'not_open') {
                res.status(400).json({ message: 'Only open batches can be edited' });
                return;
            }
            const errorMessages = {
                total_below_sold: 'Total Kg cannot be less than the kg already sold',
                min_above_total: 'Minimum order cannot be greater than Total Kg',
                invalid_total: 'Total Kg must be a positive number',
                invalid_min_order: 'Minimum Order must be a positive number',
                invalid_price: 'Price per Kg must be a positive number',
                invalid_delivery_charge: 'Delivery Charge must be a positive number',
                invalid_title: 'Title is required',
                invalid_district: 'District is required',
                invalid_harvest_date: 'Harvest Date is invalid',
                invalid_crop: 'Selected crop was not found',
                inactive_crop: 'Selected crop is inactive',
            };
            res.status(400).json({
                message: errorMessages[result.error ?? 'unknown'] ?? 'Invalid batch data',
            });
            return;
        }
        res.status(200).json(result.batch);
    }
    catch (error) {
        if (error instanceof BatchValidationError) {
            res.status(400).json({ message: error.message });
            return;
        }
        if (isBatchInputError(error)) {
            res.status(400).json({
                message: 'Invalid batch data',
                detail: error.message,
            });
            return;
        }
        console.error('Update batch failed:', error);
        res.status(500).json({ message: 'Failed to update batch' });
    }
}
export async function deleteBatchHandler(req, res) {
    const id = req.params.id;
    const operatorEmail = res.locals.email;
    const result = await deleteBatchByOperator(id, operatorEmail);
    if ('error' in result) {
        if (result.error === 'not_found') {
            res.status(404).json({ message: 'Batch not found' });
            return;
        }
        res.status(400).json({
            message: 'Cannot delete a batch that has confirmed, dispatched or delivered orders',
        });
        return;
    }
    res.status(200).json({ message: 'Batch deleted' });
}
export async function updateBatchStatusHandler(req, res) {
    const id = req.params.id;
    const operatorEmail = res.locals.email;
    const result = await updateBatchStatusByOperator(id, operatorEmail, req.body.status);
    if ('error' in result) {
        if (result.error === 'not_found') {
            res.status(404).json({ message: 'Batch not found' });
            return;
        }
        res.status(400).json({ message: 'Invalid status change' });
        return;
    }
    res.status(200).json(result.batch);
}
export async function getBatchOrdersHandler(req, res) {
    const id = req.params.id;
    const operatorEmail = res.locals.email;
    const orders = await getOrdersForBatch(id, operatorEmail);
    if (!orders) {
        res.status(404).json({ message: 'Batch not found' });
        return;
    }
    res.status(200).json(orders);
}
