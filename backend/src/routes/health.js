import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'StudyMate API',
    version: '1.0.0',
    time: new Date().toISOString(),
  });
});

export default router;
