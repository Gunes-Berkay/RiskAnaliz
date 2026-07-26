import express from 'express';
import { downloadDocx, downloadPdf, downloadExcel } from '../controllers/reportController.js';

const router = express.Router();

router.get('/docx/:id', downloadDocx);
router.get('/pdf/:id', downloadPdf);
router.get('/excel/:id', downloadExcel);

export default router;
