/** Tests for names.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fillNames, findMistakes, type ProjectNames } from './names.ts';

const NAMES: ProjectNames = { specCode: 'SHOP', projectName: 'Web shop', repository: 'my-account/web-shop' };

/** Checks that the names with one change have exactly one mistake, with the expected message or a part of it. */
function assertMistake(change: Partial<ProjectNames>, expectedMessage: string): void {
  const mistakes = findMistakes({ ...NAMES, ...change });
  assert.equal(mistakes.length, 1);
  assert.ok(mistakes[0]?.includes(expectedMessage), `expected '${expectedMessage}', got: ${mistakes[0]}`);
}

test('simple names have no mistakes', () => {
  assert.deepEqual(findMistakes(NAMES), []);
});

test('names with every allowed kind of symbol have no mistakes', () => {
  assert.deepEqual(findMistakes({ specCode: 'A1', projectName: 'Café 2.0 (beta)', repository: 'a/b.c_d' }), []);
});

for (const specCode of ['', 'S', 'shop', '1SHOP', 'WEB-SHOP', 'ABCDEFGHIJK']) {
  test(`the code '${specCode}' does not have 2 to 10 capitals or digits`, () => {
    assertMistake({ specCode }, 'the code');
  });
}

for (const projectName of ['', ' shop', "Robin's shop", 'A "shop"', 'A & B', '<b>', 'a\\', '*shop*']) {
  test(`the name '${projectName}' has a symbol that breaks the spec document, or no text`, () => {
    assertMistake({ projectName }, 'the name');
  });
}

for (const projectName of ['X (C)', 'X (R) y', 'X (TM)', 'x -- y', 'x--y', 'x... y']) {
  test(`the name '${projectName}' has something that AsciiDoc shows as another symbol`, () => {
    assertMistake({ projectName }, 'shows them as other symbols');
  });
}

test('the code of the specs has no placeholder in it', () => {
  assertMistake({ specCode: 'PRJ' }, "'PRJ' can't have PRJ in it");
});

test('the name of the project has no placeholder in it', () => {
  assertMistake({ projectName: 'My PRJ' }, "'My PRJ' can't have PRJ in it");
});

test('the repository has no placeholder in it', () => {
  assertMistake({ repository: 'my-account/PRJ-shop' }, "'my-account/PRJ-shop' can't have PRJ in it");
});

for (const repository of ['', 'web-shop', 'https://github.com/a/b', 'a/b/c']) {
  test(`the repository '${repository}' is not an owner and a name`, () => {
    assertMistake({ repository }, 'the repository');
  });
}

test('a repository on GitLab can be in a group inside another group', () => {
  assert.deepEqual(findMistakes({ ...NAMES, repository: 'company/team/web-shop', host: 'gitlab' }), []);
});

test('a repository on GitLab needs a group or an account', () => {
  assertMistake({ repository: 'web-shop', host: 'gitlab' }, 'the repository');
});

test('the name of the project is filled in', () => {
  assert.equal(fillNames('# PROJECT_NAME', NAMES), '# Web shop');
});

test('the code of the specs is filled in everywhere', () => {
  assert.equal(fillNames('PRJ.SEC.001, PRJ.SEC.002', NAMES), 'SHOP.SEC.001, SHOP.SEC.002');
});

test('the repository is filled in', () => {
  assert.equal(fillNames('github.com/OWNER/REPOSITORY/releases', NAMES), 'github.com/my-account/web-shop/releases');
});

test('the main package gets the name of the repository', () => {
  assert.equal(fillNames('"name": "baseline-project"', NAMES), '"name": "web-shop"');
});

test('the main package gets the last part of an address with groups', () => {
  assert.equal(fillNames('"name": "baseline-project"', { ...NAMES, repository: 'company/team/web-shop' }), '"name": "web-shop"');
});

test('a project without a host gets the text for GitHub', () => {
  assert.equal(fillNames('a pull request for GH-43', NAMES), 'a pull request for GH-43');
});

test('a project on GitLab gets the text for GitLab', () => {
  assert.equal(fillNames('a pull request for GH-43', { ...NAMES, host: 'gitlab' }), 'a merge request for GL-43');
});

test('a name of the project that looks like a code of an issue stays the same on GitLab', () => {
  assert.equal(fillNames('# PROJECT_NAME', { ...NAMES, projectName: 'Motor GH-5', host: 'gitlab' }), '# Motor GH-5');
});

test('the note about the baseline is removed', () => {
  const text = '<!-- baseline:start -->\nAbout the baseline\n<!-- baseline:end -->\n\n# PROJECT_NAME\n';
  assert.equal(fillNames(text, NAMES), '# Web shop\n');
});
