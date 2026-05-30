import { Router } from 'express';
import { z } from 'zod';
import { fetchWikipediaFacts } from '../services/wikipedia';
import { rewriteWithClaude } from '../services/claude';

const router = Router();

const NarrationRequestSchema = z.object({
  poiId: z.string(),
  poiName: z.string().min(1),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  voicePersona: z.string(),
});

const DIRECTION_CUES = [
  'Just ahead on your left,',
  'Coming up on your right,',
  'Straight ahead,',
  'As you pass by,',
  'Running past you now,',
  'On your left,',
  'On your right,',
];

function randomDirectionCue(): string {
  return DIRECTION_CUES[Math.floor(Math.random() * DIRECTION_CUES.length)];
}

router.post('/', async (req, res, next) => {
  try {
    const { poiId, poiName, location, voicePersona } = NarrationRequestSchema.parse(req.body);

    const [rawFacts] = await Promise.all([
      fetchWikipediaFacts(poiName, location),
    ]);

    const text = await rewriteWithClaude(rawFacts, voicePersona, poiName);
    const directionCue = randomDirectionCue();

    res.json({ poiId, text, directionCue });
  } catch (err) {
    next(err);
  }
});

export default router;
