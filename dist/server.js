import express from 'express';
import mongoose from 'mongoose';
import app from './api/src/app.js';
import { connectToMongoDB } from './api/src/config/db.js';
// Vercel detects Express apps from a root `server.ts` entry that imports
// `express` and default-exports the app. This wrapper keeps the existing
// app/routes untouched and makes sure MongoDB is connected before a request
// reaches them in the serverless runtime.
let connectionPromise = null;
async function ensureDatabaseConnection() {
    if (mongoose.connection.readyState === 1) {
        return;
    }
    if (!connectionPromise) {
        connectionPromise = connectToMongoDB().finally(() => {
            connectionPromise = null;
        });
    }
    await connectionPromise;
}
const server = express();
server.use(async (_req, _res, next) => {
    try {
        await ensureDatabaseConnection();
        next();
    }
    catch (error) {
        next(error);
    }
});
server.use(app);
export default server;
