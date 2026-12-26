/* eslint obsidianmd/no-nodejs-modules: "off" -- Node's test runner is used only in this test file. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { withWriteLock } from './writeQueue.ts';

void test('database writes wait for a read-modify-write operation to finish', async () => {
    const key = {};
    const events: string[] = [];
    let finishMigration!: () => void;
    let signalStarted!: () => void;
    const started = new Promise<void>(resolve => { signalStarted = resolve; });

    const migration = withWriteLock(key, async () => {
        events.push('migration-start');
        signalStarted();
        await new Promise<void>(resolve => { finishMigration = resolve; });
        events.push('migration-write');
    });
    const append = withWriteLock(key, async () => { events.push('append'); });

    await started;
    assert.deepEqual(events, ['migration-start']);
    finishMigration();
    await Promise.all([migration, append]);
    assert.deepEqual(events, ['migration-start', 'migration-write', 'append']);
});

void test('a failed database write does not block later writes', async () => {
    const key = {};
    await assert.rejects(withWriteLock(key, async () => { throw new Error('failed'); }));
    let ran = false;
    await withWriteLock(key, async () => { ran = true; });
    assert.equal(ran, true);
});
