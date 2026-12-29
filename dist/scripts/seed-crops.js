import mongoose from 'mongoose';
import { connectToMongoDB } from '../api/src/config/db.js';
import Crop from '../api/src/modules/crop/crop.model.js';
// The crop dropdown lists these categories directly (flat list, no sub-crops).
const crops = [
    { name: 'Vegetables', category: 'Vegetables', isActive: true },
    { name: 'Fruits', category: 'Fruits', isActive: true },
    { name: 'Rice & Paddy', category: 'Rice & Paddy', isActive: true },
    { name: 'Pulses', category: 'Pulses', isActive: true },
    { name: 'Spices', category: 'Spices', isActive: true },
    { name: 'Oilseeds', category: 'Oilseeds', isActive: true },
    { name: 'Cereals & Grains', category: 'Cereals & Grains', isActive: true },
    { name: 'Flowers', category: 'Flowers', isActive: true },
    { name: 'Herbs', category: 'Herbs', isActive: true },
    { name: 'Nuts', category: 'Nuts', isActive: true },
    { name: 'Sugar Crops', category: 'Sugar Crops', isActive: true },
    { name: 'Other Crops', category: 'Other Crops', isActive: true },
];
async function seedCrops() {
    await connectToMongoDB();
    let inserted = 0;
    for (const crop of crops) {
        const result = await Crop.updateOne({ name: crop.name }, { $setOnInsert: crop }, { upsert: true });
        if (result.upsertedCount > 0) {
            inserted += 1;
        }
    }
    console.log(`Seed complete: ${inserted} inserted, ${crops.length - inserted} already existed.`);
    await mongoose.disconnect();
}
seedCrops().catch(async (error) => {
    console.error('Failed to seed crops:', error);
    await mongoose.disconnect();
    process.exit(1);
});
