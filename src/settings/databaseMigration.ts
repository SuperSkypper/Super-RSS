type JsonRecord = Record<string, unknown>;

const validStatuses = new Set(['skip_shorts', 'skip_live', 'old_article', 'mark_as_read']);

function record(value: unknown): JsonRecord | null {
    return typeof value === 'object' && value !== null ? value as JsonRecord : null;
}

function stringValue(value: unknown): string {
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return String(value);
    return '';
}

function normalizePubDate(raw: string): string {
    if (!raw || raw === '0' || raw === '0000000000000') return '0000000000000';
    const numeric = Number(raw);
    if (!Number.isNaN(numeric) && numeric > 0) return String(numeric).padStart(13, '0');
    const parsed = Date.parse(raw);
    return !Number.isNaN(parsed) && parsed > 0 ? String(parsed).padStart(13, '0') : '0000000000000';
}

/** Returns normalized JSONL when a migration is needed, or null for a current database. */
export function migrateDatabaseContent(raw: string): string | null {
    const lines = raw.split('\n').filter(line => line.trim().length > 0);
    const needsMigration = lines.some(line => {
        if (line.includes('"cleared"') || /"ts":\s*\d/.test(line) || !line.includes('"title"')) return true;
        try {
            const entry = record(JSON.parse(line));
            if (!entry) return true;
            const pubDate = stringValue(entry.pubDate);
            const ts = stringValue(entry.ts);
            return !/^\d+$/.test(pubDate) || !/^\d+$/.test(ts);
        } catch {
            return true;
        }
    });
    if (!needsMigration) return null;

    const latest = new Map<string, JsonRecord>();
    for (const line of lines) {
        try {
            const entry = record(JSON.parse(line));
            if (!entry) continue;
            const link = stringValue(entry.link);
            if (!link) continue;
            if (entry.status === 'cleared') {
                latest.delete(link);
                continue;
            }
            latest.set(link, entry);
        } catch {
            // Ignore corrupted lines while retaining all valid records.
        }
    }

    const migrated = [...latest].map(([link, entry]) => {
        const ts = stringValue(entry.ts) || '0000000000000';
        const status = validStatuses.has(String(entry.status)) ? entry.status : 'old_article';
        return JSON.stringify({
            ts: ts.padStart(13, '0'),
            pubDate: normalizePubDate(stringValue(entry.pubDate)),
            status,
            link,
            title: stringValue(entry.title),
        });
    });
    return migrated.join('\n') + (migrated.length > 0 ? '\n' : '');
}
