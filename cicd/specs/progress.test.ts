/** Tests for the percentage of specs that are met. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activePercentage } from './progress.ts';

/** Makes the first line of a spec. */
function specLine(code: string, status: string): string {
  return `[id=${code},status=${status},revision=2026-12-27,parents=""]\n`;
}

test('half of the specs are met when one of two is active', () => {
  const pages = new Map([['page.adoc', specLine('PRJ.PROD.001', 'active') + specLine('PRJ.PROD.002', 'new')]]);
  assert.equal(activePercentage(pages), 50);
});
