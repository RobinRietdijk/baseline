/** Tests for add.ts. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { addBaseline, type AddResult, findDifferent } from './add.ts';
import { runGit } from './git.ts';
import { readRecord } from './record.ts';
import { commitFiles, createProject, createRepo, NAMES } from './test-repos.ts';
import { updateProject } from './update.ts';

const BASELINE_FILES = {
  '.gitignore': 'out/\n',
  'README.md': '# PROJECT_NAME\n',
  'documents/rules.md': 'PRJ.SEC.001\n',
  'cicd/setup/names.ts': 'PRJ\n',
};

/** Adds a small baseline to a project with the given files. */
function add(projectFiles: Record<string, string>): AddResult & { baseline: string; project: string } {
  const baseline = createRepo(BASELINE_FILES);
  const project = createRepo(projectFiles);
  return { ...addBaseline(project, baseline, NAMES), baseline, project };
}

/** Returns the text of a file in a folder. */
function read(folder: string, filePath: string): string {
  return readFileSync(join(folder, filePath), 'utf8');
}

test('a file that the project does not have is added with its names', () => {
  assert.equal(read(add({ 'app.txt': 'app\n' }).project, 'documents/rules.md'), 'SHOP.SEC.001\n');
});

test('the added files are listed', () => {
  assert.deepEqual(add({ '.gitignore': 'out/\n' }).added, ['README.md', 'documents/rules.md']);
});

test('the license of the baseline does not become the license of the project', () => {
  const project = createRepo({ 'app.txt': 'app\n' });
  addBaseline(project, createRepo({ ...BASELINE_FILES, LICENSE: 'Everybody may use this.\n' }), NAMES);
  assert.equal(existsSync(join(project, 'LICENSE')), false);
});

test('a license of the project is not listed as different from that of the baseline', () => {
  const project = createRepo({ LICENSE: 'Nobody may use this.\n' });
  const baseline = createRepo({ ...BASELINE_FILES, LICENSE: 'Everybody may use this.\n' });
  assert.deepEqual(addBaseline(project, baseline, NAMES).different, []);
});

test('the setup is not added', () => {
  assert.equal(existsSync(join(add({ 'app.txt': 'app\n' }).project, 'cicd/setup')), false);
});

test('a placeholder in a file of the project itself stays', () => {
  assert.equal(read(add({ 'app.txt': 'PRJ\n' }).project, 'app.txt'), 'PRJ\n');
});

test('a file that both have keeps the text of the project', () => {
  assert.equal(read(add({ 'README.md': '# Shop\n' }).project, 'README.md'), '# Shop\n');
});

test('a file that both have is listed as different', () => {
  assert.deepEqual(add({ 'README.md': '# Shop\n' }).different, ['README.md']);
});

test('the version of the baseline of a different file can be read', () => {
  assert.equal(read(add({ 'README.md': '# Shop\n' }).baselineVersions, 'README.md'), '# Web shop\n');
});

test('a file with the same text is not listed as different', () => {
  assert.deepEqual(add({ '.gitignore': 'out/\n' }).different, []);
});

test('a file with other capitals counts as the same file', () => {
  assert.deepEqual(add({ 'Readme.md': '# Shop\n' }).different, ['Readme.md']);
});

test('nothing is added in a place where the project has a file instead of a folder', () => {
  assert.deepEqual(add({ documents: 'text\n' }).different, ['documents']);
});

test('an existing file that git ignores is not overwritten', () => {
  const project = createRepo({ '.gitignore': 'documents/\n' });
  commitFiles(project, { 'documents/rules.md': 'own\n' });
  addBaseline(project, createRepo(BASELINE_FILES), NAMES);
  assert.equal(read(project, 'documents/rules.md'), 'own\n');
});

test('an added file that the project ignores is listed', () => {
  assert.deepEqual(add({ '.gitignore': 'documents/\n' }).ignored, ['documents/rules.md']);
});

test('the project remembers the version of the baseline', () => {
  const { baseline, project } = add({ 'app.txt': 'app\n' });
  assert.deepEqual(readRecord(project), { commit: runGit(baseline, 'rev-parse', 'HEAD'), names: NAMES });
});

test('the project can get later improvements', () => {
  const { baseline, project } = add({ 'README.md': '# Shop\n' });
  commitFiles(project, {});
  commitFiles(baseline, { 'documents/rules.md': 'PRJ.SEC.002\n' });
  updateProject(project, baseline);
  assert.equal(read(project, 'documents/rules.md'), 'SHOP.SEC.002\n');
});

test('it stops when the project already has the baseline', () => {
  const baseline = createRepo(BASELINE_FILES);
  assert.throws(() => addBaseline(createProject(baseline, {}), baseline, NAMES), /already has the baseline/);
});

test('it stops when the project has changes that are not committed', () => {
  const project = createRepo({ 'app.txt': 'app\n' });
  writeFileSync(join(project, 'app.txt'), 'changed\n');
  assert.throws(() => addBaseline(project, createRepo(BASELINE_FILES), NAMES), /not committed/);
});

test('nothing is added to a folder that has other capitals in the project', () => {
  assert.equal(existsSync(join(add({ 'Documents/notes.txt': 'text\n' }).project, 'documents/rules.md')), false);
});

test('a folder with other capitals is listed as different', () => {
  assert.deepEqual(add({ 'Documents/notes.txt': 'text\n' }).different, ['Documents']);
});

test('the different files can be found again', () => {
  const { baseline, project } = add({ 'README.md': '# Shop\n' });
  assert.deepEqual(findDifferent(project, baseline).different, ['README.md']);
});

test('the different files are found again with the version that the project remembers', () => {
  const { baseline, project } = add({ 'README.md': '# Shop\n' });
  commitFiles(baseline, { 'README.md': '# PROJECT_NAME, newer\n' });
  assert.equal(read(findDifferent(project, baseline).baselineVersions, 'README.md'), '# Web shop\n');
});

test('finding the different files again adds nothing', () => {
  const { baseline, project } = add({ 'README.md': '# Shop\n' });
  rmSync(join(project, 'documents/rules.md'));
  findDifferent(project, baseline);
  assert.equal(existsSync(join(project, 'documents/rules.md')), false);
});
