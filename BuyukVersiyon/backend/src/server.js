import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import userRoutes from './routes/userRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ana Yönlendiriciler (Routes)
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/reports', reportRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    version: '2.0.0-Enterprise',
    message: 'Antigravity RiskAI Enterprise Backend aktif ve çalışıyor 🚀',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`🚀 [Büyük Versiyon Backend]: Sunucu http://localhost:${PORT} adresinde başladı!`);
  console.log(`📚 RAG Bilgi Bankası ve Çoklu Ajan Orkestratörü hazır.`);
});
