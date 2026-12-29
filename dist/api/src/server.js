import app from './app.js';
import { connectToMongoDB } from './config/db.js';
app.listen(5000, () => {
    connectToMongoDB().catch(() => {
        process.exit(1);
    });
});
