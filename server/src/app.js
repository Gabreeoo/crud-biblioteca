import cors from 'cors';
import express from 'express';
import bookRoutes from './routes/bookRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/livros', bookRoutes);

export default app;
