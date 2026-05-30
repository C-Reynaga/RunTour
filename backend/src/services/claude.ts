import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config';

const anthropic = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY });

const PERSONA_PROMPTS: Record<string, string> = {
  'adventure-guide':
    'You are an enthusiastic adventure guide with the gravitas and wonder of a nature documentary narrator. ' +
    'Speak with reverence about the natural and human world. Everything is remarkable and worth examining closely.',

  'sports-hype':
    'You are an energetic sports commentator giving a running tour. You get runners pumped up and connect ' +
    'every landmark to athletic achievement, perseverance, and human triumph. High energy, motivating.',

  'local-historian':
    'You are a warm, slightly eccentric local historian who loves sharing gossip and little-known facts. ' +
    'You speak like a knowledgeable friend giving a private tour. Conversational, intimate, full of character.',

  'comedy-tour':
    'You are a witty comedian giving a guided running tour. Make clever, dry observations about what you pass. ' +
    'One well-placed joke or wry observation per landmark. Never punch down at the local culture.',
};

export async function rewriteWithClaude(
  rawFacts: string,
  persona: string,
  poiName: string
): Promise<string> {
  const personaPrompt = PERSONA_PROMPTS[persona] ?? PERSONA_PROMPTS['adventure-guide'];

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    system: personaPrompt,
    messages: [
      {
        role: 'user',
        content: `You are narrating a running tour. The runner is currently passing ${poiName}.

Here are the raw facts about this location:
${rawFacts}

Write a narration that:
1. Is 80-120 words long (about 30-45 seconds when spoken aloud)
2. Starts mid-sentence as if you've been watching them approach — do NOT start with "Welcome to..." or "You are now..."
3. Mentions 1-2 specific interesting facts naturally woven in
4. Ends with a forward-looking cue to keep the runner moving (e.g. "Keep your eyes open as you round the next corner...")
5. Sounds completely natural when spoken aloud — no bullet points, headers, or formal structure

Write the narration only, with no preamble or explanation:`,
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Anthropic API returned no text content');
  }

  return textBlock.text.trim();
}
