/** Tests for protect-main.ts, in a real repo and started in the same way as Claude Code does. */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const HOOK = join(import.meta.dirname, 'protect-main.ts');
const STOPPED = 2;
const ALLOWED = 0;

const repo = mkdtempSync(join(tmpdir(), 'test-'));
after(() => rmSync(repo, { recursive: true, force: true }));

/** Runs git in the repo of these tests. */
function git(...gitArguments: string[]): void {
  execFileSync('git', gitArguments, { cwd: repo, stdio: 'ignore' });
}

git('init', '--initial-branch=main');
git('-c', 'user.name=Test', '-c', 'user.email=test@localhost', '-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '--message=First');
git('branch', 'feature/a');

/** Runs the hook for a command, with the repo on the given branch, and returns its exit code. */
function runHook(command: string, currentBranch: string): number | null {
  git('checkout', currentBranch);
  return spawnSync('node', [HOOK], { input: JSON.stringify({ cwd: repo, tool_input: { command } }) }).status;
}

test('the hook stops a push on main', () => {
  assert.equal(runHook('git push', 'main'), STOPPED);
});

test('the hook allows a push on another branch', () => {
  assert.equal(runHook('git push', 'feature/a'), ALLOWED);
});

test('the hook knows which branches exist', () => {
  assert.equal(runHook('git checkout feature/a && git push', 'main'), ALLOWED);
});

test('the hook knows that a file is not a branch', () => {
  assert.equal(runHook('git checkout package.json && git push', 'main'), STOPPED);
});

test('the hook stops a push on main when it does not know the folder', () => {
  assert.equal(runHook('cd "$FOLDER" && git push', 'main'), STOPPED);
});

test('the hook stops a push on a branch that git pushes to main', () => {
  git('remote', 'add', 'origin', repo);
  git('update-ref', 'refs/remotes/origin/main', 'main');
  git('config', 'branch.feature/a.remote', 'origin');
  git('config', 'branch.feature/a.merge', 'refs/heads/main');
  git('config', 'push.default', 'upstream');
  assert.equal(runHook('git push', 'feature/a'), STOPPED);
});
