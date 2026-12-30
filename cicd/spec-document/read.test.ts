/** Tests for read.ts, with small pages in a temporary folder. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findTopicNames, readPage } from './read.ts';
import { createSpecText, writePages } from './pages-for-tests.ts';

test('the last block of a spec is its history', async () => {
  const folder = await writePages({ safety: createSpecText('PRJ.SAFE.001', 'The reason.') });
  const [chapter] = (await readPage('safety', folder)).chapters;
  assert.match(chapter.specs[0].history, /First version/);
});

test('text after the history of a spec stops the build', async () => {
  const folder = await writePages({ safety: `${createSpecText('PRJ.SAFE.001', 'The reason.')}\nA note.\n` });
  await assert.rejects(readPage('safety', folder), /PRJ\.SAFE\.001: the history must be the last part/);
});

test('a heading inside a spec stops the build', async () => {
  const folder = await writePages({ safety: createSpecText('PRJ.SAFE.001', 'The reason.\n\n==== Terms\n\nText.') });
  await assert.rejects(readPage('safety', folder), /PRJ\.SAFE\.001: the history must be the last part/);
});

test('the topics are the pages that the Document Overview links to', async () => {
  const folder = await writePages({ README: 'xref:product.adoc[Product] and xref:web-shop_2.adoc[Web shop]' });
  assert.deepEqual(findTopicNames(await readPage('README', folder)), ['product', 'web-shop_2']);
});

for (const name of ['safety rules', 'sécurité', 'safety.v2']) {
  test(`a topic page with the name '${name}' stops the build`, async () => {
    const page = await readPage('README', await writePages({ README: `xref:${name}.adoc[Safety]` }));
    assert.throws(() => findTopicNames(page), /can only have/);
  });
}
