import express from 'express';
import { getUsers, getUserHistory, createUser } from '../controllers/userController.js';

const router = express.Router();

router.get('/', getUsers);
router.get('/:id/history', getUserHistory);
router.post('/', createUser);

export default router;
