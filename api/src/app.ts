import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, {
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import userRouter from './modules/user/user.route.ts';
import cropRouter from './modules/crop/crop.route.ts';
import batchRouter from './modules/batch/batch.route.ts';
import orderRouter from './modules/order/order.route.ts';
import adminRouter from './modules/admin/admin.route.ts';
import operatorRouter from './modules/operator/operator.route.ts';
import paymentRouter from './modules/payment/payment.route.ts';
import aiRouter from './modules/ai/ai.route.ts';
import statsRouter from './modules/stats/stats.route.ts';

const require = createRequire(import.meta.url);
const cors = require('cors') as (options: {
  origin: string[];
  credentials: boolean;
}) => RequestHandler;

const app: Express = express();

app.use(
  cors({ origin: [process.env.CLIENT_URL as string], credentials: true }),
);
const uploadsRoot = path.resolve(
  fileURLToPath(new URL('../../uploads', import.meta.url)),
);

app.use(express.json());
app.use(
  '/uploads',
  express.static(uploadsRoot, {
    fallthrough: true,
    index: false,
  }),
);
app.use('/api/users', userRouter);
app.use('/api/crops', cropRouter);
app.use('/api/batches', batchRouter);
app.use('/api/orders', orderRouter);
app.use('/api/admin', adminRouter);
app.use('/api/operator', operatorRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/ai', aiRouter);
app.use('/api/stats', statsRouter);

app.use(
  (
    error: { type?: string; status?: number },
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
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
  },
);


app.get('/', (req: Request, res: Response) => {
  res.send('Hello Bangladesh');
});


// app.listen(3000);
export default app;