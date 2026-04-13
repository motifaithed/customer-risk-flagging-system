import express from 'express';
import customerRoutes from './routes/customer.routes';
import { errorHandler } from './middleware/errors';

const app = express();

app.use(express.json());

app.use('/api', customerRoutes);

app.use(errorHandler);

export default app;
