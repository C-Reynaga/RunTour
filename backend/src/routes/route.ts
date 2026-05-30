import { Router } from 'express';
import { z } from 'zod';
import { planLoopRoute } from '../algorithms/routePlanner';

const router = Router();

const RouteRequestSchema = z.object({
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  durationMinutes: z.union([z.literal(20), z.literal(45), z.literal(90)]),
});

router.post('/', async (req, res, next) => {
  try {
    const { location, durationMinutes } = RouteRequestSchema.parse(req.body);
    const route = await planLoopRoute(location, durationMinutes);
    res.json({ route });
  } catch (err) {
    next(err);
  }
});

export default router;
