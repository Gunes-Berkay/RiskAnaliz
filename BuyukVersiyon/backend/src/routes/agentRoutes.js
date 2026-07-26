import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { analyzeStep1, analyzeStep2, uploadKnowledgeDoc, getKnowledgeDocs, deleteKnowledgeDoc } from '../controllers/agentController.js';

const router = express.Router();

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: 'uploads/' });

router.post('/analyze-step1', analyzeStep1);
router.post('/analyze-step2', analyzeStep2);
router.post('/ingest-doc', upload.single('document'), uploadKnowledgeDoc);
router.get('/docs', getKnowledgeDocs);
router.delete('/docs/:id', deleteKnowledgeDoc);

export default router;
