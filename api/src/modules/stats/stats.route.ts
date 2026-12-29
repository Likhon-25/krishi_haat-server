import express from 'express';
import { getPublicStatsHandler } from './stats.controller.ts';

const statsRouter = express.Router();

// Public, read-only aggregate numbers shown on the home page.
statsRouter.get('/public', getPublicStatsHandler);

export default statsRouter;
