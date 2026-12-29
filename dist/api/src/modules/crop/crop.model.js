import mongoose from 'mongoose';
import { CROP_CATEGORIES } from './crop.constants.js';
const cropSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    category: {
        type: String,
        required: true,
        enum: CROP_CATEGORIES,
    },
    image: { type: String },
    season: { type: String },
    description: { type: String },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});
const Crop = mongoose.model('Crop', cropSchema, 'crops');
export default Crop;
