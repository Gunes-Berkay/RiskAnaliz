import express from 'express';
import { getProjects, getProjectById, updateMitigationStatus, deleteProject } from '../controllers/projectController.js';

const router = express.Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id/mitigation/:mitId', updateMitigationStatus);
router.delete('/:id', deleteProject);

export default router;
