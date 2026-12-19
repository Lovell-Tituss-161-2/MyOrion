import { CALLIGRAPHY_WHITELIST, QUICK_CALLIGRAPHY_CHIPS } from '../data/calligraphyMapping';
import type { CalligraphyInputMode, CalligraphyWhitelistEntry, ComboLine } from '../types/campaign';

export function normalizeVietnameseText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stableHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export interface CalligraphyMatchResult {
  entry: CalligraphyWhitelistEntry;
  meaning: string;
  blessing: string;
  comboLine: ComboLine;
  source: 'rule_based';
}

export function matchCalligraphyRuleBased(input: {
  inputMode: CalligraphyInputMode;
  selectedChip?: string;
  recipientName?: string;
  wishText?: string;
}): CalligraphyMatchResult {
  const cleanName = (input.recipientName ?? '').trim();
  const cleanWish = (input.wishText ?? '').trim();
  let matchedEntry: CalligraphyWhitelistEntry | undefined;

  if (input.inputMode === 'chip' && input.selectedChip) {
    const chipMatch = QUICK_CALLIGRAPHY_CHIPS.find(
      (c) => normalizeVietnameseText(c.label) === normalizeVietnameseText(input.selectedChip ?? '')
    );
    if (chipMatch) {
      matchedEntry = CALLIGRAPHY_WHITELIST.find((e) => e.key === chipMatch.characterKey);
    }
  }

  if (!matchedEntry && cleanWish) {
    const normalizedWish = ` ${normalizeVietnameseText(cleanWish)} `;
    let bestScore = 0;
    let bestEntry: CalligraphyWhitelistEntry | undefined;

    for (const entry of CALLIGRAPHY_WHITELIST) {
      let score = 0;
      for (const kw of entry.keywords) {
        const kwNorm = normalizeVietnameseText(kw);
        if (!kwNorm) continue;
        const isPhrase = kwNorm.includes(' ');
        if (isPhrase && normalizedWish.includes(` ${kwNorm} `)) {
          score += 5;
        } else if (isPhrase && normalizedWish.includes(kwNorm)) {
          score += 4;
        } else if (!isPhrase && normalizedWish.includes(` ${kwNorm} `)) {
          score += 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (bestScore > 0 && bestEntry) {
      matchedEntry = bestEntry;
    }
  }

  if (!matchedEntry && cleanName) {
    const namePool = ['phuc', 'an', 'loc', 'khang', 'dat', 'tam'];
    const key = namePool[stableHash(normalizeVietnameseText(cleanName)) % namePool.length];
    matchedEntry = CALLIGRAPHY_WHITELIST.find((e) => e.key === key);
  }

  const finalEntry = matchedEntry ?? CALLIGRAPHY_WHITELIST[0];

  const personalizedMeaning = cleanName
    ? `Dành riêng cho ${cleanName}: ${finalEntry.coreMeaning}`
    : finalEntry.coreMeaning;

  const personalizedBlessing = cleanName
    ? finalEntry.defaultBlessing.replace(
        /^(Kính chúc|Chúc)/,
        `$1 ${cleanName}`
      )
    : finalEntry.defaultBlessing;

  return {
    entry: finalEntry,
    meaning: personalizedMeaning,
    blessing: personalizedBlessing,
    comboLine: finalEntry.comboLine,
    source: 'rule_based',
  };
}

export function findWhitelistEntryByCharacter(character: string): CalligraphyWhitelistEntry | undefined {
  const norm = normalizeVietnameseText(character);
  return CALLIGRAPHY_WHITELIST.find(
    (entry) => normalizeVietnameseText(entry.character) === norm || entry.key === norm
  );
}
