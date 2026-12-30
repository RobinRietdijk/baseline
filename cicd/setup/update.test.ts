/** Tests for update.ts. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { runGit } from './git.ts';
import { readRecord } from './record.ts';
import { commitFiles, createProject, createRepo, NAMES } from './test-repos.ts';
import { updateProject } from './update.ts';

const RULES = '# Rules for PROJECT_NAME\n\none\ntwo\nthree\nfour\nfive\n';
const PROJECT_RULES = RULES.replace('PROJECT_NAME', 'Web shop');

/** Makes a baseline with the rules, and a project made from it that has the given rules. */
function createBoth(projectRules = PROJECT_RULES): { baseline: string; project: string } {
  const baseline = createRepo({ 'rules.md': RULES, 'documents/spec/product.adoc': 'Example\n', 'part/a.md': 'a\n' });
  const project = createProject(baseline, { 'rules.md': projectRules, 'documents/spec/product.adoc': 'Shop\n', 'part/a.md': 'a\n' });
  return { baseline, project };
}

/** Returns the text of a file in a folder. */
function read(folder: string, filePath: string): string {
  return readFileSync(join(folder, filePath), 'utf8');
}

test('a change in the baseline comes into the project', () => {
  const { baseline, project } = createBoth();
  commitFiles(baseline, { 'rules.md': RULES.replace('five', 'FIVE') });
  updateProject(project, baseline);
  assert.equal(read(project, 'rules.md'), PROJECT_RULES.replace('five', 'FIVE'));
});

test('a change also comes in when the baseline has another kind of commit codes', () => {
  const baseline = createRepo({ 'rules.md': RULES }, 'sha256');
  const project = createProject(baseline, { 'rules.md': PROJECT_RULES });
  commitFiles(baseline, { 'rules.md': RULES.replace('five', 'FIVE') });
  updateProject(project, baseline);
  assert.equal(read(project, 'rules.md'), PROJECT_RULES.replace('five', 'FIVE'));
});

test('a change of the project itself stays', () => {
  const { baseline, project } = createBoth(PROJECT_RULES.replace('one', 'ONE'));
  commitFiles(baseline, { 'rules.md': RULES.replace('five', 'FIVE') });
  updateProject(project, baseline);
  assert.equal(read(project, 'rules.md'), PROJECT_RULES.replace('one', 'ONE').replace('five', 'FIVE'));
});

test('a new file gets the names of the project', () => {
  const { baseline, project } = createBoth();
  commitFiles(baseline, { 'new.md': 'PRJ.SEC.001 in OWNER/REPOSITORY\n' });
  updateProject(project, baseline);
  assert.equal(read(project, 'new.md'), 'SHOP.SEC.001 in my-account/web-shop\n');
});

test('a new license of the baseline does not change the license of the project', () => {
  const baseline = createRepo({ 'rules.md': RULES });
  const project = createProject(baseline, { 'rules.md': PROJECT_RULES, LICENSE: 'Nobody may use this.\n' });
  commitFiles(baseline, { LICENSE: 'Everybody may use this.\n' });
  updateProject(project, baseline);
  assert.equal(read(project, 'LICENSE'), 'Nobody may use this.\n');
});

test('a project gets a new license of the baseline in cicd/', () => {
  const { baseline, project } = createBoth();
  commitFiles(baseline, { LICENSE: 'Everybody may use this.\n' });
  updateProject(project, baseline);
  assert.match(read(project, 'cicd/LICENSE-baseline'), /Everybody may use this/);
});

test('a project on GitLab gets a change in the words of GitLab', () => {
  const baseline = createRepo({ 'rules.md': RULES });
  const project = createProject(baseline, { 'rules.md': PROJECT_RULES }, { ...NAMES, host: 'gitlab' });
  commitFiles(baseline, { 'rules.md': RULES.replace('five', 'Open a pull request') });
  updateProject(project, baseline);
  assert.equal(read(project, 'rules.md'), PROJECT_RULES.replace('five', 'Open a merge request'));
});

test('a change of the pipeline on GitHub stays out of a project on GitLab', () => {
  const baseline = createRepo({ '.github/workflows/pipeline.yml': 'a\n' });
  const project = createProject(baseline, { 'a.md': 'a\n' }, { ...NAMES, host: 'gitlab' });
  commitFiles(baseline, { '.github/workflows/pipeline.yml': 'b\n' });
  updateProject(project, baseline);
  assert.equal(existsSync(join(project, '.github')), false);
});

test('a file that the baseline deleted also goes away in the project', () => {
  const { baseline, project } = createBoth();
  rmSync(join(baseline, 'part/a.md'));
  commitFiles(baseline, {});
  updateProject(project, baseline);
  assert.equal(existsSync(join(project, 'part/a.md')), false);
});

test('a file that the project deleted stays away', () => {
  const { baseline, project } = createBoth();
  rmSync(join(project, 'part/a.md'));
  commitFiles(project, {});
  commitFiles(baseline, { 'part/a.md': 'b\n' });
  assert.deepEqual(updateProject(project, baseline), { hasNews: true, skipped: ['part/a.md'], conflicts: [], oldPnpmFiles: [] });
  assert.equal(existsSync(join(project, 'part/a.md')), false);
});

test('a change in the same place is a conflict', () => {
  const { baseline, project } = createBoth(PROJECT_RULES.replace('five', '5'));
  commitFiles(baseline, { 'rules.md': RULES.replace('five', 'FIVE') });
  assert.deepEqual(updateProject(project, baseline).conflicts, ['rules.md']);
});

test('the logo of the project moves along when the baseline moves its folder', () => {
  const folders = { old: 'documents/spec/build', new: 'cicd/spec-document' };
  const styles = { 'a.css': 'a\nb\nc\n', 'b.css': 'd\ne\nf\n' };
  const filesIn = (folder: string, files: Record<string, string>) => Object.fromEntries(Object.entries(files).map(([name, text]) => [`${folder}/${name}`, text]));
  const baseline = createRepo(filesIn(folders.old, { ...styles, 'logo.svg': 'example\n' }));
  const project = createProject(baseline, filesIn(folders.old, { ...styles, 'logo.svg': 'own\n' }));
  rmSync(join(baseline, folders.old), { recursive: true });
  commitFiles(baseline, filesIn(folders.new, { ...styles, 'logo.svg': 'example\n' }));
  assert.deepEqual(updateProject(project, baseline).conflicts, []);
  assert.equal(read(project, `${folders.new}/logo.svg`), 'own\n');
});

/** Updates a project that has a package of its own, to a baseline that moved the files of pnpm to cicd/. */
function updateWithOwnPackage(): { project: string; oldPnpmFiles: string[] } {
  const baseline = createRepo({ 'pnpm-workspace.yaml': 'packages:\n  - cicd\n' });
  const project = createProject(baseline, { 'pnpm-workspace.yaml': 'packages:\n  - cicd\n  - app\n' });
  rmSync(join(baseline, 'pnpm-workspace.yaml'));
  commitFiles(baseline, { 'cicd/pnpm-workspace.yaml': 'packages:\n  - cicd\n' });
  return { project, oldPnpmFiles: updateProject(project, baseline).oldPnpmFiles };
}

test('the files of pnpm of the project stay when the baseline moves its own', () => {
  assert.equal(read(updateWithOwnPackage().project, 'pnpm-workspace.yaml'), 'packages:\n  - cicd\n  - app\n');
});

test('the files of pnpm of the baseline arrive in their new place without those of the project', () => {
  assert.equal(read(updateWithOwnPackage().project, 'cicd/pnpm-workspace.yaml'), 'packages:\n  - cicd\n');
});

test('the files of pnpm that the baseline moved are listed', () => {
  assert.deepEqual(updateWithOwnPackage().oldPnpmFiles, ['pnpm-workspace.yaml']);
});

test('the specs of the project stay when the example in the baseline changes', () => {
  const { baseline, project } = createBoth();
  commitFiles(baseline, { 'documents/spec/product.adoc': 'Other example\n' });
  updateProject(project, baseline);
  assert.equal(read(project, 'documents/spec/product.adoc'), 'Shop\n');
});

test('the way in which the tests of the project name specs stays', () => {
  const { baseline, project } = createBoth();
  commitFiles(project, { 'cicd/specs/test-marks.ts': 'chosen\n' });
  commitFiles(baseline, { 'cicd/specs/test-marks.ts': 'example\n' });
  updateProject(project, baseline);
  assert.equal(read(project, 'cicd/specs/test-marks.ts'), 'chosen\n');
});

test('the written checks of the project stay', () => {
  const { baseline, project } = createBoth();
  commitFiles(project, { 'documents/project/checks.md': 'measured\n' });
  commitFiles(baseline, { 'documents/project/checks.md': 'example\n' });
  updateProject(project, baseline);
  assert.equal(read(project, 'documents/project/checks.md'), 'measured\n');
});

test('the setup does not come back', () => {
  const { baseline, project } = createBoth();
  commitFiles(baseline, { 'cicd/setup/names.ts': 'PRJ\n' });
  updateProject(project, baseline);
  assert.equal(existsSync(join(project, 'cicd/setup')), false);
});

test('the project remembers the new version', () => {
  const { baseline, project } = createBoth();
  const commit = commitFiles(baseline, { 'new.md': 'new\n' });
  updateProject(project, baseline);
  assert.deepEqual(readRecord(project), { commit, names: NAMES });
});

test('a second update only brings what is new since the first one', () => {
  const { baseline, project } = createBoth();
  commitFiles(baseline, { 'new.md': 'new\n' });
  updateProject(project, baseline);
  rmSync(join(project, 'new.md'));
  commitFiles(project, {});
  commitFiles(baseline, { 'newer.md': 'newer\n' });
  updateProject(project, baseline);
  assert.equal(existsSync(join(project, 'new.md')), false);
});

test('nothing changes when the project has the newest version', () => {
  const { baseline, project } = createBoth();
  assert.equal(updateProject(project, baseline).hasNews, false);
  assert.equal(runGit(project, 'status', '--porcelain'), '');
});

test('the update stops when the project has changes that are not committed', () => {
  const { baseline, project } = createBoth();
  writeFileSync(join(project, 'rules.md'), 'changed\n');
  assert.throws(() => updateProject(project, baseline), /not committed/);
});
