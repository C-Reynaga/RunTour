import { Router } from 'express';

const router = Router();

// Curated voice personas mapped to ElevenLabs voice IDs.
// Users should replace these IDs with voices from their ElevenLabs account.
const CURATED_VOICES = [
  {
    id: 'pNInz6obpgDQGcFmaJgB', // Adam - deep, clear
    name: 'Adventure Guide',
    persona: 'adventure-guide',
    previewText: "Remarkable — just ahead lies one of this city's most extraordinary secrets.",
  },
  {
    id: 'ErXwobaYiN019PkySvjV', // Antoni - energetic
    name: 'Sports Hype',
    persona: 'sports-hype',
    previewText: "You're pushing hard, champion — and this next landmark is pure inspiration fuel!",
  },
  {
    id: 'VR6AewLTigWG4xSOukaG', // Arnold - warm, authoritative
    name: 'Local Historian',
    persona: 'local-historian',
    previewText: "Oh, now this is fascinating — most people walk right past without realising what happened here.",
  },
  {
    id: 'yoZ06aMxZJJ28mfd3POQ', // Sam - conversational
    name: 'Comedy Tour',
    persona: 'comedy-tour',
    previewText: "Architects in this era had one rule: make it expensive, then make it more expensive.",
  },
];

router.get('/', (_req, res) => {
  res.json({ voices: CURATED_VOICES });
});

export default router;
