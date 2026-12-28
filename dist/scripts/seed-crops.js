import mongoose from 'mongoose';
import { connectToMongoDB } from '../api/src/config/db.js';
import Crop from '../api/src/modules/crop/crop.model.js';
async function seedCrops() {
    await connectToMongoDB();
    const count = await Crop.countDocuments();
    if (count > 0) {
        console.log(`Crops already exist (${count}). Skipping seed.`);
        await mongoose.disconnect();
        return;
    }
    const crops = await Crop.insertMany([
        {
            name: 'Himsagar Mango',
            category: 'Fruit',
            season: 'Summer',
            description: 'Sweet, fiberless Himsagar mangoes from Rajshahi orchards.',
            isActive: true,
        },
        {
            name: 'Lychee',
            category: 'Fruit',
            season: 'Summer',
            description: 'Juicy Bombai lychees freshly picked from Dinajpur.',
            isActive: true,
        },
        {
            name: 'Chinigura Rice',
            category: 'Rice & Grain',
            season: 'Year-round',
            description: 'Aromatic Chinigura rice, freshly milled for everyday meals.',
            isActive: true,
        },
    ]);
    console.log(`Inserted ${crops.length} crops.`);
    await mongoose.disconnect();
}
seedCrops().catch(async (error) => {
    console.error('Failed to seed crops:', error);
    await mongoose.disconnect();
    process.exit(1);
});
