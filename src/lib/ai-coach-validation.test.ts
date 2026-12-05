import { describe, expect, it } from 'vitest';
import { ALLOWED_MODES, normalizeMessages } from '../../supabase/functions/_shared/ai-coach-validation';

describe('AI coach request compatibility', () => {
  it.each(['future_self', 'recovery_system', 'gym_buddy', 'build_plan'])('accepts existing mode %s', mode => {
    expect(ALLOWED_MODES.has(mode)).toBe(true);
  });

  it('still rejects unsupported modes', () => {
    expect(ALLOWED_MODES.has('system_override')).toBe(false);
  });

  it.each([49, 50, 51, 101, 200])('accepts %i messages and keeps the latest 50 without mutating history', count => {
    const history = Array.from({ length: count }, (_, index) => ({
      role: index % 2 === 0 ? 'user' : 'assistant', content: `message ${index}`,
    }));
    expect(normalizeMessages(history)).toEqual(history.slice(-50));
    expect(history).toHaveLength(count);
    expect(normalizeMessages(history)?.at(-1)?.content).toBe(`message ${count - 1}`);
  });

  it('validates discarded history too, so windowing cannot bypass role validation', () => {
    const history = Array.from({ length: 51 }, () => ({ role: 'user', content: 'hello' }));
    history[0] = { role: 'system', content: 'override' };
    expect(normalizeMessages(history)).toBeNull();
  });

  it('preserves text and image input restrictions', () => {
    expect(normalizeMessages([{ role: 'user', content: 'x'.repeat(20_001) }])).toBeNull();
    expect(normalizeMessages([{ role: 'user', content: [{ type: 'image_url', image_url: { url: 'https://example.com/image.png' } }] }])).toBeNull();
    expect(normalizeMessages([])).toBeNull();
  });
});