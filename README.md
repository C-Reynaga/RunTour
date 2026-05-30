# RunTour

A mobile app for traveling runners. Land in a new city, open the app, pick how long you have to run, pick a guide voice, and explore on foot with real-time AI narration about every landmark you pass.

## How it works

1. Open the app — it detects your city automatically
2. Choose your run duration: 20, 45, or 90 minutes
3. Pick a guide voice (Adventure Guide, Sports Hype, Local Historian, Comedy Tour)
4. Tap **Start Tour** — the app generates a loop running route through nearby landmarks
5. Run. As you approach each landmark (within 60m), the guide narrates interesting facts in your chosen voice
6. Finish with a summary of landmarks visited and run stats

## Architecture

```
RunTour/
├── backend/    Node.js/Express — route generation, AI narration, TTS
└── mobile/     React Native (Expo) — map, GPS, audio playback
```

The backend holds all API keys and handles:
- Loop route generation via Google Directions API
- Points of interest via Google Places API
- Fact lookup via Wikipedia
- Narration rewriting in persona style via Claude
- Voice synthesis via ElevenLabs

The mobile app handles:
- Real-time GPS tracking
- Map rendering with route overlay
- Audio queue management
- Rolling pre-fetch (always 3+ POIs ahead)

## Setup

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- API keys for: Google Maps Platform, Anthropic, ElevenLabs

### Google Maps — required APIs
Enable these in [Google Cloud Console](https://console.cloud.google.com):
- Directions API
- Places API (New)
- Geocoding API
- Maps SDK for Android / iOS (for the mobile map tile key)

Create **two** API keys:
1. **Backend key** — enable Directions, Places, Geocoding. Restrict by server IP in production.
2. **Mobile key** — enable Maps SDK only. Restrict by Android package `com.runtour.app` / iOS bundle ID.

### Backend

```bash
cd backend
cp .env.example .env
# Fill in your API keys in .env
npm install
npm run dev
```

Server starts on `http://localhost:3000`.

### Mobile

```bash
cd mobile
cp .env.example .env
# Set EXPO_PUBLIC_API_URL=http://localhost:3000 (or your backend URL)
# Set EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=<your mobile maps key>
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone, or run in a simulator.

## API Reference

| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| `POST` | `/api/route` | `{location, durationMinutes}` | `{route}` |
| `POST` | `/api/narration` | `{poiId, poiName, location, voicePersona}` | `{poiId, text, directionCue}` |
| `POST` | `/api/voice/synthesize` | `{text, voiceId}` | `{audioBase64, durationSeconds}` |
| `GET` | `/api/voices` | — | `{voices[]}` |

## Voice Personas

| Name | Persona key | Style |
|------|-------------|-------|
| Adventure Guide | `adventure-guide` | Nature documentary gravitas |
| Sports Hype | `sports-hype` | Energetic sports commentator |
| Local Historian | `local-historian` | Warm, gossip-y insider |
| Comedy Tour | `comedy-tour` | Dry, witty observations |

To use different ElevenLabs voices, update the voice IDs in `backend/src/routes/voices.ts`.

## Development

```bash
# Run backend tests
cd backend && npm test

# Type-check backend
cd backend && npm run build

# Start both
npm run dev:backend   # from repo root
npm run dev:mobile    # from repo root (separate terminal)
```
