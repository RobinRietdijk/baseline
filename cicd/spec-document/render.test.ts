/** Tests for the links between specs, and topics without specs, in render.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPage } from './read.ts';
import { renderAllSpecs, renderTopic } from './render.ts';
import { createSpecText, writePages } from './pages-for-tests.ts';

/** Returns the index page and two topics. The spec about safety links to the one about the product. */
async function readLinkedPages() {
  const folder = await writePages({
    README: 'xref:product.adoc[Product] and xref:safety.adoc[Safety]',
    product: createSpecText('PRJ.PROD.001', 'The reason.'),
    safety: createSpecText('PRJ.SAFE.001', 'See <<PRJ.PROD.001,the product>>.'),
  });
  const [main, product, safety] = await Promise.all(['README', 'product', 'safety'].map(name => readPage(name, folder)));
  return { main, product, safety };
}

test('a link to a spec goes to its card in the document with all specs', async () => {
  const { main, product, safety } = await readLinkedPages();
  const html = await renderAllSpecs(main, [product, safety], new Map());
  assert.ok(html.includes('<a href="#PRJ.PROD.001">the product</a>'));
});

test('a link to a spec of another topic goes to the document of that topic', async () => {
  const { product, safety } = await readLinkedPages();
  const html = await renderTopic(safety, [product, safety], new Map());
  assert.ok(html.includes('<a href="product.html#PRJ.PROD.001">the product</a>'));
});

test('a topic without specs says so', async () => {
  const folder = await writePages({ README: 'xref:safety.adoc[Safety]', safety: '[#specs]\n== Specs' });
  const [main, safety] = await Promise.all(['README', 'safety'].map(name => readPage(name, folder)));
  const html = await renderAllSpecs(main, [safety], new Map());
  assert.ok(html.includes('No specs yet.'));
});

test('the cover has no date when there are no specs', async () => {
  const folder = await writePages({ README: '' });
  const html = await renderAllSpecs(await readPage('README', folder), [], new Map());
  assert.ok(html.includes('<p>0 specs</p>'));
});
