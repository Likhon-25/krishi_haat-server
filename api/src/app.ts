import express, { type Express, type Request, type Response } from 'express';
import userRouter from './modules/user/user.route.ts';
import cropRouter from './modules/crop/crop.route.ts';
import batchRouter from './modules/batch/batch.route.ts';

const app: Express = express();

app.use(express.json());
app.use('/api/users', userRouter);
app.use('/api/crops', cropRouter);
app.use('/api/batches', batchRouter);


app.get('/', (req: Request, res: Response) => {
  res.send('Hello Bangladesh');
});


// app.listen(3000);
export default app;