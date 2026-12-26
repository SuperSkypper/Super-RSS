/* eslint obsidianmd/no-nodejs-modules: "off" -- Node's test runner is used only in this test file. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { markReadWithFrontmatter, restoreReadProperty } from './markAsReadUndo.ts';

void test('undo restores only the configured property value captured before marking', () => {
    const frontmatter: Record<string, unknown> = { Read: true, Other: 'keep' };
    assert.equal(restoreReadProperty(frontmatter, 'Read', 'pending', true), true);
    assert.deepEqual(frontmatter, { Read: 'pending', Other: 'keep' });
});

void test('undo removes a newly added property and preserves a later edit', () => {
    const frontmatter: Record<string, unknown> = { Read: true };
    assert.equal(restoreReadProperty(frontmatter, 'Read', undefined, false), true);
    assert.deepEqual(frontmatter, {});

    frontmatter.Read = false;
    assert.equal(restoreReadProperty(frontmatter, 'Read', undefined, false), false);
    assert.deepEqual(frontmatter, { Read: false });
});

void test('processFrontMatter integration marks the configured property and undo restores it', async () => {
    const frontmatter: Record<string, unknown> = { Read: 'later', Keep: 'untouched' };
    let calls = 0;
    const processFrontMatter = async (change: (fm: Record<string, unknown>) => void): Promise<void> => {
        calls++;
        change(frontmatter);
    };

    const previous = await markReadWithFrontmatter(processFrontMatter, 'Read');
    assert.deepEqual(frontmatter, { Read: true, Keep: 'untouched' });
    await processFrontMatter(fm => {
        assert.equal(restoreReadProperty(fm, 'Read', previous.value, previous.existed), true);
    });
    assert.deepEqual(frontmatter, { Read: 'later', Keep: 'untouched' });
    assert.equal(calls, 2);
});
