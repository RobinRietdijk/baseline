/** Tests for repository.ts. They search this file itself. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findLines } from './repository.ts';

const UNIQUE_TEXT = 'this text is only in repository.test.ts';

test('a line is found with the path of its file', () => {
  const lineText = `const UNIQUE_TEXT = '${UNIQUE_TEXT}';`;
  assert.deepEqual(findLines(UNIQUE_TEXT, []), [{ filePath: 'cicd/specs/repository.test.ts', lineText }]);
});

test('an excluded folder is not searched', () => {
  assert.deepEqual(findLines(UNIQUE_TEXT, ['cicd/specs']), []);
});
