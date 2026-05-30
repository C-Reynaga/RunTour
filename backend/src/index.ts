import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import routeRouter from './routes/route';
import narrationRouter from './routes/narration';
import voiceRouter from './routes/voice';
import voicesRouter from './routes/voices';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';

const app = express();

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(rateLimiter);

app.use('/api/route', routeRouter);
app.use('/api/narration', narrationRouter);
app.use('/api/voice', voiceRouter);
app.use('/api/voices', voicesRouter);

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'RunTour Backend' });
});

app.use(errorHandler);

app.listen(parseInt(config.PORT), () => {
  console.log(`RunTour backend running on port ${config.PORT} (${config.NODE_ENV})`);
});

export default app;
