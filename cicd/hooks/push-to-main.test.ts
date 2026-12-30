/** Tests for push-to-main.ts. */
import assert from 'node:assert/strict';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { pushesToMain } from './push-to-main.ts';

const REPO = resolve('/work/repo');
const REPOS_ON_MAIN = [resolve('/work/other'), resolve(homedir(), 'other')];

/** Returns whether the command pushes to main, when the repo is on the given branch and the other repos are on main. */
function check(command: string, currentBranch: string): boolean {
  return pushesToMain(command, REPO, {
    findPushTarget: folder => (REPOS_ON_MAIN.includes(folder) ? 'main' : currentBranch),
    isBranch: (_, name) => name === 'main' || name === 'feature/a',
  });
}

const STOPPED_ON_A_BRANCH = [
  'git push origin main',
  'git push -u origin main',
  'git push --force origin main',
  'git push origin +main',
  'git push origin HEAD:main',
  'git push origin feature/a:refs/heads/main',
  'git push origin feature/a main',
  'git push origin :main',
  'git push origin --delete main',
  'git push -o ci.skip origin main',
  'git push --repo=origin main',
  'git push --all',
  'git push --mirror origin',
  "git push origin 'refs/heads/*'",
  'git push origin :',
  'git push "origin" "main"',
  'git push \\\n  origin main',
  'git -C . push origin main',
  'git -c push.default=current push origin main',
  '/usr/bin/git push origin main',
  'GIT_TRACE=1 git push origin main',
  'timeout 30 git push origin main',
  'pnpm test && git push origin main',
  'pnpm test; git push origin main',
  'if true; then git push origin main; fi',
  '(git push origin main)',
  'git checkout main && git merge feature/a && git push',
  'git switch main\ngit push',
  'cd ../other && git push',
  'git -C ../other push',
  'cd ~/other && git push',
  'git push origin main 2>&1 | tail -5',
  'git push origin main>push.log',
  'git push --tags origin main',
  "# Let's publish\ngit push origin main\ngit log -1 --format='%h'",
  '# publish the work \\\ngit push origin main',
  'git push origin main # publish',
  "echo '# text' && git push origin main",
];
for (const command of STOPPED_ON_A_BRANCH) {
  test(`on a branch, this pushes to main: ${JSON.stringify(command)}`, () => {
    assert.equal(check(command, 'feature/a'), true);
  });
}

const STOPPED_ON_MAIN = [
  'git push',
  'git push origin',
  'git push origin HEAD',
  'git push -u origin @',
  'git commit -m "a" && git push',
  'git push 2>&1',
  'git push origin 2>&1 | tail -5',
  'git push > push.log 2>&1',
  'git push &> push.log',
  'git push --follow-tags',
  'git checkout package.json && git push',
  'git checkout . && git push',
  'git checkout -- feature/a && git push',
  'git push # publish the work',
  'git push -u origin "$(git branch --show-current)"',
  'git push -u origin $(git branch --show-current)',
  'git push origin "`git branch --show-current`"',
  'git push origin $BRANCH',
  'git push origin HEAD:$BRANCH',
];
for (const command of STOPPED_ON_MAIN) {
  test(`on main, this pushes to main: ${command}`, () => {
    assert.equal(check(command, 'main'), true);
  });
}

const ALLOWED_ON_A_BRANCH = [
  'git push',
  'git push -u origin HEAD',
  'git push origin feature/a',
  'git push origin feature/main',
  'git push origin main:feature/a',
  'git push origin feature/a-main',
  'git push origin v1.0.0',
  'git fetch origin main',
  'git log origin/main',
  'git commit -m "git push origin main"',
  "echo 'git push origin main'",
  'cat > notes.md <<EOF\ngit push origin main\nEOF',
  'grep "git push" main',
  'git push origin feature/a # not main',
  'git push -u origin "$(git branch --show-current)"',
  '# git push origin main',
];
for (const command of ALLOWED_ON_A_BRANCH) {
  test(`on a branch, this doesn't push to main: ${JSON.stringify(command)}`, () => {
    assert.equal(check(command, 'feature/a'), false);
  });
}

const ALLOWED_ON_MAIN = [
  'git push origin feature/a',
  'git push origin feature/a > main',
  'git checkout -b feature/b && git push -u origin HEAD',
  'git switch -c feature/b && git push',
  'git checkout feature/a && git push',
  'git push --tags',
  'git push origin --tags',
  'git push origin feature/$NAME',
];
for (const command of ALLOWED_ON_MAIN) {
  test(`on main, this doesn't push to main: ${command}`, () => {
    assert.equal(check(command, 'main'), false);
  });
}
