import express, { type Express, type Request, type Response } from 'express';
import userRouter from './modules/user/user.route.ts';
import cropRouter from './modules/crop/crop.route.ts';
import batchRouter from './modules/batch/batch.route.ts';
import orderRouter from './modules/order/order.route.ts';
import adminRouter from './modules/admin/admin.route.ts';
import operatorRouter from './modules/operator/operator.route.ts';

const app: Express = express();

app.use(express.json());
app.use('/api/users', userRouter);
app.use('/api/crops', cropRouter);
app.use('/api/batches', batchRouter);
app.use('/api/orders', orderRouter);
app.use('/api/admin', adminRouter);
app.use('/api/operator', operatorRouter);


app.get('/', (req: Request, res: Response) => {
  res.send('Hello Bangladesh');
});


// app.listen(3000);
export default app;