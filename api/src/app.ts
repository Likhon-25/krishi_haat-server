import express, { type Express, type Request, type Response } from 'express';
import userRouter from './modules/user/user.route.ts';

const app: Express = express();

app.use(express.json());
app.use('/api/users', userRouter);


app.get('/', (req: Request, res: Response) => {
  res.send('Hello Bangladesh');
});


// app.listen(3000);
export default app;