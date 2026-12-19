import type { CalligraphyInputMode, ComboLine } from '../types/campaign';
import {
  findWhitelistEntryByCharacter,
  matchCalligraphyRuleBased,
} from '../utils/calligraphyMatcher';

export interface CalligraphyApiResponse {
  character: string;
  reading: string;
  meaning: string;
  blessing: string;
  comboLine: ComboLine;
  source: 'rule_based' | 'gemini';
}

/**
 * Gọi server-side /api/calligraphy (bị khóa whitelist 12 chữ) khi có mong muốn tự do.
 * Nếu offline, chưa bật khóa API, hoặc lỗi -> fallback tức thì sang rule-based matcher.
 */
export async function requestCalligraphyReading(input: {
  inputMode: CalligraphyInputMode;
  selectedChip?: string;
  recipientName?: string;
  wishText?: string;
}): Promise<CalligraphyApiResponse> {
  const fallback = matchCalligraphyRuleBased(input);

  // Rule-based chip mode stays instantaneous and zero-latency
  if (input.inputMode === 'chip' && !input.wishText) {
    return {
      character: fallback.entry.character,
      reading: fallback.entry.reading,
      meaning: fallback.meaning,
      blessing: fallback.blessing,
      comboLine: fallback.comboLine,
      source: 'rule_based',
    };
  }

  // Call server-side Gemini/OpenRouter endpoint unless explicitly disabled via VITE_ENABLE_AI_API=false
  const enableRemoteAi = import.meta.env.VITE_ENABLE_AI_API !== 'false';
  if (enableRemoteAi && input.inputMode === 'free_text' && input.wishText?.trim()) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 12000);
      const res = await fetch('/api/calligraphy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: controller.signal,
      });
      window.clearTimeout(timeout);

      if (res.ok) {
        const data = (await res.json()) as Partial<CalligraphyApiResponse>;
        const matched = data.character ? findWhitelistEntryByCharacter(data.character) : undefined;
        if (matched && data.meaning && data.blessing) {
          return {
            character: matched.character,
            reading: matched.reading,
            meaning: String(data.meaning).slice(0, 320),
            blessing: String(data.blessing).slice(0, 260),
            comboLine: matched.comboLine,
            source: 'gemini',
          };
        }
      }
    } catch {
      // Fall back gracefully to deterministic rule-based matcher
    }
  }

  return {
    character: fallback.entry.character,
    reading: fallback.entry.reading,
    meaning: fallback.meaning,
    blessing: fallback.blessing,
    comboLine: fallback.comboLine,
    source: 'rule_based',
  };
}
