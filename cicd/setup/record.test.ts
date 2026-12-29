/** Tests for record.ts. */
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { runGit } from './git.ts';
import { findBaselineCommit } from './record.ts';
import { commitFiles, createFolder, createRepo } from './test-repos.ts';

test('a project has the version of the baseline with the same files as its first commit', () => {
  const baseline = createRepo({ 'a.md': '1\n' });
  const commit = commitFiles(baseline, { 'a.md': '2\n' });
  commitFiles(baseline, { 'a.md': '3\n' });
  const project = createRepo({ 'a.md': '2\n' });
  commitFiles(project, { 'a.md': 'changed\n' });
  assert.deepEqual(findBaselineCommit(project, baseline), { commit, isGuess: false });
});

test('the version is also found when the baseline has another kind of commit codes', () => {
  const baseline = createRepo({ 'a.md': '1\n' }, 'sha256');
  const commit = commitFiles(baseline, { 'a.md': '2\n' });
  commitFiles(baseline, { 'a.md': '3\n' });
  assert.equal(findBaselineCommit(createRepo({ 'a.md': '2\n' }), baseline).commit, commit);
});

test('a project with other files has the newest version from before its first commit', () => {
  const baseline = createRepo({ 'a.md': '1\n' });
  const commit = commitFiles(baseline, { 'a.md': '2\n' });
  const project = createRepo({ 'a.md': 'other\n' });
  assert.deepEqual(findBaselineCommit(project, baseline), { commit, isGuess: true });
});

test('a clone of the baseline has the version that it was cloned from', () => {
  const baseline = createRepo({ 'a.md': '1\n' });
  const commit = commitFiles(baseline, { 'a.md': '2\n' });
  const project = join(createFolder(), 'project');
  runGit(baseline, 'clone', '--quiet', baseline, project);
  commitFiles(baseline, { 'a.md': '3\n' });
  assert.equal(findBaselineCommit(project, baseline).commit, commit);
});
