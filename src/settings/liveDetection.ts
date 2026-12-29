// ─── Live stream title detection ──────────────────────────────────────────────
//
// Keyword matching rules (case-insensitive):
//  - Keywords containing letters/numbers must match a whole word, so "live"
//    does not match "Delivery", "Alive" or "Streamer".
//  - Symbol-only keywords (e.g. "🔴") match anywhere in the title.
//  - The bare words "live" and "stream" additionally ignore common
//    non-broadcast phrases such as "Xbox Live", "live service" or
//    "live action", which otherwise skipped regular videos permanently.

const AMBIGUOUS_KEYWORDS = new Set(['live', 'stream']);

const NON_BROADCAST_PHRASES: Record<string, string[]> = {
    live: [
        'xbox live',
        'live service',
        'live services',
        'live action',
        'live-action',
        'live wallpaper',
        'live preview',
        'live captions',
        'live translation',
        'live ops',
    ],
    stream: [],
};

/** Splits the comma-separated keyword setting into normalised keywords. */
export function parseLiveKeywords(raw: string | undefined): string[] {
    if (!raw) return [];
    return raw
        .split(',')
        .map(keyword => keyword.trim().toLowerCase())
        .filter(Boolean);
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** True when the keyword is made of word characters and should match whole words. */
function isWordKeyword(keyword: string): boolean {
    return /[\p{L}\p{N}]/u.test(keyword);
}

function matchesWholeWord(text: string, keyword: string): boolean {
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(keyword)}(?![\\p{L}\\p{N}])`, 'u');
    return pattern.test(text);
}

function stripPhrases(text: string, phrases: string[]): string {
    let result = text;
    for (const phrase of phrases) {
        result = result.split(phrase).join(' ');
    }
    return result;
}

/**
 * Returns true when the title looks like a live stream for the given
 * comma-separated keyword list.
 */
export function isLiveStreamTitle(title: string | undefined, keywords: string | undefined): boolean {
    const rawTitle = title ?? '';
    if (!rawTitle.trim()) return false;

    const parsedKeywords = parseLiveKeywords(keywords);
    if (parsedKeywords.length === 0) return false;

    const lowerTitle = rawTitle.toLowerCase();

    for (const keyword of parsedKeywords) {
        if (!isWordKeyword(keyword)) {
            if (lowerTitle.includes(keyword)) return true;
            continue;
        }

        const haystack = AMBIGUOUS_KEYWORDS.has(keyword)
            ? stripPhrases(lowerTitle, NON_BROADCAST_PHRASES[keyword] ?? [])
            : lowerTitle;

        if (matchesWholeWord(haystack, keyword)) return true;
    }

    return false;
}
