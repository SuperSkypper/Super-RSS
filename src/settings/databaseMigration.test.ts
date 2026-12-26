/* eslint obsidianmd/no-nodejs-modules: "off" -- Node's test runner exercises this pure migration module. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { migrateDatabaseContent } from './databaseMigration.ts';

void test('a cleared tombstone removes the preceding status for that link', () => {
    const prior = { ts: '100', pubDate: '100', status: 'mark_as_read', link: 'https://example.test/a', title: 'A' };
    const cleared = { ts: '200', pubDate: '100', status: 'cleared', link: 'https://example.test/a', title: 'A' };
    const reread = { ts: '300', pubDate: '100', status: 'mark_as_read', link: 'https://example.test/b', title: 'B' };
    const migrated = migrateDatabaseContent([prior, cleared, reread].map(entry => JSON.stringify(entry)).join('\n') + '\n');

    assert.ok(migrated);
    const records = migrated.split('\n').filter(Boolean).map(line => JSON.parse(line) as { link: string });
    assert.deepEqual(records.map(entry => entry.link), ['https://example.test/b']);
});
