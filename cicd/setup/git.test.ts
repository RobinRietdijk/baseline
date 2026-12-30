/** Tests for git.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runGit } from './git.ts';
import { createRepo } from './test-repos.ts';

test('runGit returns a long text, such as the list of files of a large project', () => {
  const text = 'a'.repeat(3_000_000);
  assert.equal(runGit(createRepo({ 'long.txt': text }), 'show', 'HEAD:long.txt').length, text.length);
});
