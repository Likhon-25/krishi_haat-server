import 'dotenv/config';
import mongoose from 'mongoose';
export async function connectToMongoDB() {
    try {
        await mongoose.connect(`mongodb://${process.env.DB_USER}:${process.env.DB_PASSWORD}@ac-yxqvwfs-shard-00-00.wwsee86.mongodb.net:27017,ac-yxqvwfs-shard-00-01.wwsee86.mongodb.net:27017,ac-yxqvwfs-shard-00-02.wwsee86.mongodb.net:27017/KrishiHaatDB?ssl=true&replicaSet=atlas-11iv20-shard-0&authSource=admin`);
        console.log('You successfully connected to MongoDB!');
    }
    catch (err) {
        console.error('Failed to connect to MongoDB:', err.message);
        process.exit(1);
    }
}
