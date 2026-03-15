import { Router } from 'express';
import { uploadCV } from '../../infrastructure/upload/multerConfig';
import { createCandidate } from '../controllers/candidateController';

const router = Router();
router.post('/', uploadCV.single('cv'), createCandidate);
export default router;
