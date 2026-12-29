import mongoose from 'mongoose';
import { CROP_CATEGORIES } from '../crop/crop.constants.js';
const batchSchema = new mongoose.Schema({
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
    cropName: { type: String, required: true },
    category: {
        type: String,
        required: true,
        enum: CROP_CATEGORIES,
    },
    title: { type: String, required: true },
    description: { type: String },
    image: { type: String },
    district: { type: String, required: true },
    harvestDate: { type: Date, required: true },
    totalKg: { type: Number, required: true },
    availableKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    minOrderKg: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['open', 'dispatched', 'delivered', 'cancelled'],
        default: 'open',
    },
    operatorName: { type: String, required: true },
    operatorEmail: { type: String, required: true },
    farmName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});
const Batch = mongoose.model('Batch', batchSchema, 'batches');
export default Batch;
