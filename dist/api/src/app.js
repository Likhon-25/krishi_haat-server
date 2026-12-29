import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import userRouter from './modules/user/user.route.js';
import cropRouter from './modules/crop/crop.route.js';
import batchRouter from './modules/batch/batch.route.js';
import orderRouter from './modules/order/order.route.js';
import adminRouter from './modules/admin/admin.route.js';
import operatorRouter from './modules/operator/operator.route.js';
import paymentRouter from './modules/payment/payment.route.js';
import aiRouter from './modules/ai/ai.route.js';
import statsRouter from './modules/stats/stats.route.js';
const require = createRequire(import.meta.url);
const cors = require('cors');
const app = express();
app.use(cors({ origin: [process.env.CLIENT_URL], credentials: true }));
const uploadsRoot = path.resolve(fileURLToPath(new URL('../../uploads', import.meta.url)));
app.use(express.json());
app.use('/uploads', express.static(uploadsRoot, {
    fallthrough: true,
    index: false,
}));
app.use('/api/users', userRouter);
app.use('/api/crops', cropRouter);
app.use('/api/batches', batchRouter);
app.use('/api/orders', orderRouter);
app.use('/api/admin', adminRouter);
app.use('/api/operator', operatorRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/ai', aiRouter);
app.use('/api/stats', statsRouter);
app.use((error, req, res, next) => {
    if (res.headersSent) {
        next(error);
        return;
    }
    if (error?.type === 'entity.too.large' || error?.status === 413) {
        res.status(413).json({ message: 'Image is too large. Maximum size is 8 MB.' });
        return;
    }
    if (error?.type === 'entity.parse.failed') {
        res.status(400).json({ message: 'Invalid request body' });
        return;
    }
    console.error('Unhandled request error:', error);
    res.status(500).json({ message: 'Internal server error' });
});
app.get('/', (req, res) => {
    res.send('Hello Bangladesh');
});
// app.listen(3000);
export default app;
