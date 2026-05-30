import { Router } from 'express';
import { z } from 'zod';
import { synthesizeWithElevenLabs } from '../services/elevenlabs';

const router = Router();

const SynthesizeRequestSchema = z.object({
  text: z.string().min(1).max(5000),
  voiceId: z.string().min(1),
});

router.post('/synthesize', async (req, res, next) => {
  try {
    const { text, voiceId } = SynthesizeRequestSchema.parse(req.body);

    const audioBuffer = await synthesizeWithElevenLabs(text, voiceId);
    const audioBase64 = audioBuffer.toString('base64');

    // Approximate duration: ~150 words per minute for TTS
    const wordCount = text.trim().split(/\s+/).length;
    const durationSeconds = Math.ceil((wordCount / 150) * 60);

    res.json({ audioBase64, durationSeconds });
  } catch (err) {
    next(err);
  }
});

export default router;
