import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleAnalyzeScenario1,
  handleSuggestScenario2,
  handleFinalizeScenario2,
  handleDownloadDocx,
  handleDownloadPdf
} from './controllers/riskController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
dotenv.config({ path: path.join(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// API Rotaları
app.post('/api/analyze-scenario-1', handleAnalyzeScenario1);
app.post('/api/suggest-scenario-2', handleSuggestScenario2);
app.post('/api/finalize-scenario-2', handleFinalizeScenario2);
app.post('/api/download/docx', handleDownloadDocx);
app.post('/api/download/pdf', handleDownloadPdf);

// Sağlık kontrolü
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✅ Backend Sunucusu çalışıyor: http://localhost:${PORT}`);
});

export default app;
