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

test('correct names have no mistakes', () => {
  assert.deepEqual(findMistakes(NAMES), []);
  assert.deepEqual(findMistakes({ specCode: 'A1', projectName: 'Café 2.0 (beta)', repository: 'a/b.c_d' }), []);
});

test('the code of the specs has 2 to 10 capitals or digits', () => {
  for (const specCode of ['', 'S', 'shop', '1SHOP', 'WEB-SHOP', 'ABCDEFGHIJK']) assertMistake({ specCode }, 'the code');
});

test('the name has no symbols that break the spec document', () => {
  for (const projectName of ['', ' shop', "Robin's shop", 'A "shop"', 'A & B', '<b>', 'a\\', '*shop*']) {
    assertMistake({ projectName }, 'the name');
  }
});

test('the name has nothing that AsciiDoc shows as another symbol', () => {
  for (const projectName of ['X (C)', 'X (R) y', 'X (TM)', 'x -- y', 'x--y', 'x... y']) {
    assertMistake({ projectName }, 'shows them as other symbols');
  }
});

test('no name has a placeholder in it', () => {
  assertMistake({ specCode: 'PRJ' }, "'PRJ' can't have PRJ in it");
  assertMistake({ projectName: 'My PRJ' }, "'My PRJ' can't have PRJ in it");
  assertMistake({ repository: 'my-account/PRJ-shop' }, "'my-account/PRJ-shop' can't have PRJ in it");
});

test('the repository has an owner and a name', () => {
  for (const repository of ['', 'web-shop', 'https://github.com/a/b', 'a/b/c']) assertMistake({ repository }, 'the repository');
});

test('all placeholders are filled in', () => {
  assert.equal(
    fillNames('PROJECT_NAME: PRJ.SEC.001, PRJ.SEC.002, github.com/OWNER/REPOSITORY/releases', NAMES),
    'Web shop: SHOP.SEC.001, SHOP.SEC.002, github.com/my-account/web-shop/releases',
  );
});

test('the main package gets the name of the repository', () => {
  assert.equal(fillNames('"name": "baseline-project"', NAMES), '"name": "web-shop"');
});

test('the note about the baseline is removed', () => {
  const text = '<!-- baseline:start -->\nAbout the baseline\n<!-- baseline:end -->\n\n# PROJECT_NAME\n';
  assert.equal(fillNames(text, NAMES), '# Web shop\n');
});
