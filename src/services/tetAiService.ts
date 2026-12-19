import type {
  CalendarInputMode,
  CalligraphyInputMode,
  ComboLine,
  GenderOption,
} from '../types/campaign';
import {
  findWhitelistEntryByCharacter,
  matchCalligraphyRuleBased,
} from '../utils/calligraphyMatcher';
import {
  buildRuleBasedFortuneReading,
  type LocalFortuneReading,
} from '../utils/lunarCalendar';

export interface CalligraphyApiResponse {
  character: string;
  reading: string;
  meaning: string;
  blessing: string;
  comboLine: ComboLine;
  source: 'rule_based' | 'gemini';
}

export interface FortuneApiResponse extends LocalFortuneReading {
  source: 'rule_based' | 'gemini';
}

/**
 * Gọi server-side /api/calligraphy (Gemini bị khóa whitelist 12 chữ) khi có mong muốn tự do.
 * Nếu offline, chưa bật server API, hoặc lỗi -> fallback tức thì sang rule-based matcher.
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

/**
 * Can-Chi & Ngũ Hành Nạp Âm luôn tính bằng bảng tra cứu thuần logic (sexagenaryTable).
 * Phần diễn giải tích cực có thể làm giàu qua server-side /api/fortune, lỗi tự fallback nội bộ.
 */
export async function requestFortuneReading(input: {
  fullName: string;
  gender: GenderOption;
  birthDateSolar: string;
  calendarInput: CalendarInputMode;
  birthHourBranch?: string;
}): Promise<FortuneApiResponse> {
  const local = buildRuleBasedFortuneReading(input);
  if (!local) {
    throw new Error('Invalid birth date');
  }

  const enableRemoteAi = import.meta.env.VITE_ENABLE_AI_API !== 'false';
  if (!enableRemoteAi) {
    return {
      ...local,
      source: 'rule_based',
    };
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    const res = await fetch('/api/fortune', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...input,
        canChi: local.sexagenary.canChi,
        napAmName: local.sexagenary.napAmName,
        element: local.sexagenary.element,
        relationTo2027: local.sexagenary.relationTo2027,
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (res.ok) {
      const data = (await res.json()) as Partial<FortuneApiResponse>;
      if (data.reading2027 && data.advice2027 && data.blessing2027) {
        return {
          sexagenary: local.sexagenary,
          reading2027: String(data.reading2027).slice(0, 750),
          advice2027: String(data.advice2027).slice(0, 320),
          blessing2027: String(data.blessing2027).slice(0, 260),
          source: 'gemini',
        };
      }
    }
  } catch {
    // Graceful fallback to local culturally positive reading
  }

  return {
    ...local,
    source: 'rule_based',
  };
}
