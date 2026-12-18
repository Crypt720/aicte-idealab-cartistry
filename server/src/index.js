import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, isMongoConnected } from './config/db.js';
import { Saree } from './models/Saree.js';
import { SEED_SAREES } from './data/seedSarees.js';
import sareeRoutes from './routes/sareeRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import customizerRoutes from './routes/customizerRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'cartistry-mern-api',
    database: isMongoConnected() ? 'mongodb' : 'in-memory-fallback',
  });
});

app.use('/api/sarees', sareeRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/customizer', customizerRoutes);

app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

async function bootstrap() {
  const connected = await connectDB();
  if (connected) {
    const count = await Saree.countDocuments();
    if (count === 0) {
      await Saree.insertMany(SEED_SAREES);
      console.log(`[Seed] Inserted ${SEED_SAREES.length} editorial sarees into MongoDB.`);
    }
  }

  app.listen(PORT, () => {
    console.log(`[Cartistry API] Listening on http://localhost:${PORT}`);
  });
}

bootstrap();
