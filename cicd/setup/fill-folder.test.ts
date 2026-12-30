/** Tests for fill-folder.ts, also with the files of the baseline itself. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fillFolder, SETUP_FOLDERS } from './fill-folder.ts';
import { listGitPaths } from './git.ts';
import { type Host } from './host.ts';
import { readLicense } from './license.ts';
import { createRepo, NAMES } from './test-repos.ts';

const MAIN_FOLDER = join(import.meta.dirname, '../..');
/** Places where GitHub is right in every project: the baseline is there, and so are the sources of a font and of packages. */
const GITHUB_IS_RIGHT = [/github\.com\/RobinRietdijk\/baseline/, /\/LICENSE:/, /^cicd\/pnpm-lock\.yaml:/];
/** The skills that may name a platform: the pages about one, and the setup of a new project. */
const NAMES_A_PLATFORM = ['.claude/skills/git/platform', '.claude/skills/setup-project/'];

/** Makes a repo with templates, a pipeline and the pages about the platforms, and fills it in. */
function fillSmallProject(host: Host = 'gitlab'): string {
  const folder = createRepo({
    '.github/ISSUE_TEMPLATE/defect.md': '---\nname: Defect\n---\n\n## What goes wrong\n',
    '.github/pull_request_template.md': '## Goal\n',
    '.github/workflows/pipeline.yml': 'name: Pipeline\n',
    '.claude/skills/git/platform.md': '# GitHub\n',
    '.claude/skills/git/platform-gitlab.md': '# GitLab\n',
  });
  fillFolder(folder, { ...NAMES, host }, readLicense(folder));
  return folder;
}

/** Copies the current files of the baseline, fills them in, and returns all lines with their path in front, except those of the setup. */
function fillBaseline(host: Host): string[] {
  const paths = listGitPaths(MAIN_FOLDER, 'ls-files', '-z', '--cached', '--others', '--exclude-standard');
  const textPaths = paths.filter(path => existsSync(join(MAIN_FOLDER, path)) && !path.endsWith('.woff2'));
  const folder = createRepo(Object.fromEntries(textPaths.map(path => [path, readFileSync(join(MAIN_FOLDER, path), 'utf8')])));
  fillFolder(folder, { ...NAMES, host }, readLicense(folder));
  return listGitPaths(folder, 'ls-files', '-z', '--cached', '--others', '--exclude-standard')
    .filter(path => existsSync(join(folder, path)) && !SETUP_FOLDERS.some(setupFolder => path.startsWith(setupFolder)))
    .flatMap(path => readFileSync(join(folder, path), 'utf8').split('\n').map(line => `${path}: ${line}`));
}

test('GitLab gets the template for a pull request under the name that it fills in by itself', () => {
  assert.equal(readFileSync(join(fillSmallProject(), '.gitlab/merge_request_templates/Default.md'), 'utf8'), '## Goal\n');
});

test('GitLab gets a template for issues without the lines that only GitHub understands', () => {
  assert.equal(readFileSync(join(fillSmallProject(), '.gitlab/issue_templates/defect.md'), 'utf8'), '## What goes wrong\n');
});

test('GitLab gets nothing of the pipeline of GitHub', () => {
  assert.equal(existsSync(join(fillSmallProject(), '.github')), false);
});

for (const [host, title] of [['github', '# GitHub\n'], ['gitlab', '# GitLab\n']] as const) {
  test(`the skills in a project on ${host} refer to the page about that platform`, () => {
    assert.equal(readFileSync(join(fillSmallProject(host), '.claude/skills/git/platform.md'), 'utf8'), title);
  });
}

test('a project on GitHub does not keep the page about GitLab', () => {
  assert.equal(existsSync(join(fillSmallProject('github'), '.claude/skills/git/platform-gitlab.md')), false);
});

test('the skills only name a platform on the page about it', () => {
  const skillPaths = listGitPaths(MAIN_FOLDER, 'ls-files', '-z', '--cached', '--others', '--exclude-standard')
    .filter(path => path.startsWith('.claude/skills/') && !NAMES_A_PLATFORM.some(place => path.startsWith(place)) && existsSync(join(MAIN_FOLDER, path)));
  const lines = skillPaths.flatMap(path => readFileSync(join(MAIN_FOLDER, path), 'utf8').split('\n').map(line => `${path}: ${line}`));
  const wrongLines = lines.filter(line => /github|gitlab|\b(?:gh|glab) /i.test(line));
  assert.deepEqual(wrongLines.filter(line => !GITHUB_IS_RIGHT.some(place => place.test(line))), []);
});

test('nothing in a project refers to the decisions about the baseline', () => {
  assert.deepEqual(fillBaseline('github').filter(line => /decisions\.md/.test(line)), []);
});

test('nothing in a project on GitLab is about GitHub', () => {
  const wrongLines = fillBaseline('gitlab').filter(line => /github|dependabot|\bgh (?:api|pr|issue|auth)\b|\bpull$|pull request|\bGH-/i.test(line));
  assert.deepEqual(wrongLines.filter(line => !GITHUB_IS_RIGHT.some(place => place.test(line))), []);
});

test('nothing in a project on GitHub is about GitLab', () => {
  assert.deepEqual(fillBaseline('github').filter(line => /gitlab|\bglab\b|merge request|\bGL-/i.test(line)), []);
});

for (const host of ['github', 'gitlab'] as const) {
  test(`no mark of a part for one host is left in a project on ${host}`, () => {
    assert.deepEqual(fillBaseline(host).filter(line => /(?:github|gitlab):(?:start|end)/.test(line)), []);
  });
}

const BASELINE_LICENSE = 'Everybody may use this.\n';

/** Makes a repo with only the license of the baseline, and fills it in. */
function fillProjectWithLicense(): string {
  const folder = createRepo({ LICENSE: BASELINE_LICENSE });
  fillFolder(folder, NAMES, BASELINE_LICENSE);
  return folder;
}

test('a project does not get the license of the baseline as its own', () => {
  assert.equal(existsSync(join(fillProjectWithLicense(), 'LICENSE')), false);
});

test('a project keeps the license of the baseline for the parts that come from it', () => {
  assert.match(readFileSync(join(fillProjectWithLicense(), 'cicd/LICENSE-baseline'), 'utf8'), /only for the parts .* baseline[\s\S]*\n\nEverybody may use this\.\n$/);
});

test('the license that a project chose stays when the names are filled in again', () => {
  const folder = fillProjectWithLicense();
  writeFileSync(join(folder, 'LICENSE'), 'Nobody may use this.\n');
  fillFolder(folder, NAMES, BASELINE_LICENSE);
  assert.equal(readFileSync(join(folder, 'LICENSE'), 'utf8'), 'Nobody may use this.\n');
});

test('a license that the project already had before the names are filled in stays', () => {
  const folder = createRepo({ LICENSE: 'Nobody may use this.\n' });
  fillFolder(folder, NAMES, BASELINE_LICENSE);
  assert.equal(readFileSync(join(folder, 'LICENSE'), 'utf8'), 'Nobody may use this.\n');
});

test('a project with a license of its own also gets the one of the baseline', () => {
  const folder = createRepo({ LICENSE: 'Nobody may use this.\n' });
  fillFolder(folder, NAMES, BASELINE_LICENSE);
  assert.match(readFileSync(join(folder, 'cicd/LICENSE-baseline'), 'utf8'), /Everybody may use this/);
});

test('a license of the project stays when its version of the baseline had none', () => {
  const folder = createRepo({ LICENSE: 'Nobody may use this.\n' });
  fillFolder(folder, NAMES, null);
  assert.equal(existsSync(join(folder, 'LICENSE')), true);
});
