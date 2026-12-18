import { Router } from 'express';
import { CUSTOMIZER_OPTIONS } from '../data/customizerOptions.js';

const router = Router();

router.get('/options', (_req, res) => {
  res.json(CUSTOMIZER_OPTIONS);
});

export default router;
