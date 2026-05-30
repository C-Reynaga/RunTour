import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation error',
      details: err.issues,
    });
    return;
  }

  if (err instanceof Error) {
    const message = err.message;

    if (message.includes('Google Maps') || message.includes('ElevenLabs') || message.includes('Anthropic')) {
      res.status(502).json({ error: 'Upstream API error', message });
      return;
    }

    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
    return;
  }

  res.status(500).json({ error: 'Internal server error' });
}
