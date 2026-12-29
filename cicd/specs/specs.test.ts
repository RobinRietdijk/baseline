/** Tests for specs.ts. Every test puts one mistake in a small set of correct pages. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { removeCodeBlocks, type Pages } from './repository.ts';
import { checkLinks, checkSpecs, countSpecs, INDEX_PATH, SPEC_FOLDER } from './specs.ts';

const PRODUCT_PATH = `${SPEC_FOLDER}/product.adoc`;
const SAFETY_PATH = `${SPEC_FOLDER}/safety.adoc`;

const INDEX_TEXT = `= Specification

[#document-overview]
== Document Overview

=== Goal of this document

This document contains all specs.

=== Document structure

|===
| Chapter | Topic | Code

| xref:product.adoc[Product]
| The product as a whole
| \`PROD\`

| xref:safety.adoc[Safety]
| Protection of people
| \`SAFE\`
|===

=== Status of a spec

New:: Not yet built.
Active:: Met.
Changed:: Must be updated.
Dropped:: No longer applicable.

[#format]
== Format

=== Template

----
=== PRJ.TOPIC.001: Short description
----
`;

/** Returns the text of a topic page with one spec. The parent code is the code of its overarching spec. */
function createTopicPage(title: string, specCode: string, parentCode: string): string {
  return `= ${title}
:goal: what the product must do

[#document-overview]
== Document Overview

=== Goal of this document

This document defines {goal}.

=== Document structure

The format is defined in xref:README.adoc[Specification].

[#specs]
== Specs

[id=${specCode},status=new,revision=2026-01-02,parents="${parentCode}"]
=== ${specCode}: Stop

The product *must* stop.

The reason for the spec.

.History
[%collapsible]
====
2026-01-02:: Changed the text
2026-01-01:: First version
====
`;
}

/** Returns a small set of pages without mistakes. */
function createCorrectPages(): Pages {
  return new Map([
    [INDEX_PATH, removeCodeBlocks(INDEX_TEXT)],
    [PRODUCT_PATH, createTopicPage('Product', 'PRJ.PROD.001', '')],
    [SAFETY_PATH, createTopicPage('Safety', 'PRJ.SAFE.001', 'PRJ.PROD.001')],
  ]);
}

/** Returns the pages with one text on one page replaced, and stops when the page does not have the old text. */
function replaceOnPage(pages: Pages, pagePath: string, oldText: string, newText: string): Pages {
  const pageText = pages.get(pagePath) ?? '';
  assert.ok(pageText.includes(oldText), `'${oldText}' is not on ${pagePath}`);
  return new Map(pages).set(pagePath, pageText.replace(oldText, () => newText));
}

/** Checks that replacing one text in the correct pages gives a problem with the expected message, or a part of it. */
function assertProblem(pagePath: string, oldText: string, newText: string, expectedMessage: string): void {
  const messages = checkSpecs(replaceOnPage(createCorrectPages(), pagePath, oldText, newText)).map(problem => problem.message);
  assert.ok(
    messages.some(message => message.includes(expectedMessage)),
    `expected '${expectedMessage}', got: ${messages.join('; ')}`,
  );
}

test('the correct pages have no problems', () => {
  assert.deepEqual(checkSpecs(createCorrectPages()), []);
  assert.equal(countSpecs(createCorrectPages()), 2);
});

test('the build leaves out text that is not in a sub-chapter or a spec', () => {
  assertProblem(SAFETY_PATH, '[#document-overview]', 'Text.\n\n[#document-overview]', 'text before the Document Overview');
  assertProblem(SAFETY_PATH, '== Specs\n', '== Specs\n\nText.\n', "text directly under chapter 'Specs'");
});

test('the Document Overview comes first, and every chapter has a name of its own', () => {
  assertProblem(SAFETY_PATH, '[#document-overview]', '[#a]\n== A\n\n=== B\n\n[#document-overview]', 'must be the first chapter');
  assertProblem(SAFETY_PATH, '=== Goal of this document', '=== Goal', 'missing heading: === Goal of this document');
  assertProblem(SAFETY_PATH, '[#specs]\n', '', "chapter 'Specs' has no name");
  assertProblem(SAFETY_PATH, '[#specs]', '[#format]\n== Rules\n\n=== A\n\n[#specs]', "the name 'format'");
});

test('every topic has the title from the table and a goal', () => {
  assertProblem(SAFETY_PATH, '= Safety\n', '', 'the first line must be the title');
  assertProblem(SAFETY_PATH, '= Safety', '= Protection', "the title must be 'Safety'");
  assertProblem(SAFETY_PATH, ':goal: what the product must do\n', '', 'no goal');
});

test('the heading of a spec has the right level and its code', () => {
  assertProblem(SAFETY_PATH, '=== PRJ.SAFE.001: Stop', '=== Stop', 'the next line must be');
  assertProblem(SAFETY_PATH, '=== PRJ.SAFE.001', '==== PRJ.SAFE.001', 'must start with ===');
});

test('the code of a spec starts with the code of the project', () => {
  const pages = createCorrectPages();
  const specText = (pages.get(SAFETY_PATH) ?? '').split('== Specs\n')[1] ?? '';
  pages.set(SAFETY_PATH, pages.get(SAFETY_PATH) + specText.replaceAll('PRJ.SAFE.001', 'OTHER.SAFE.002'));
  const message = "OTHER.SAFE.002: the code of a spec must start with 'PRJ.', or the document does not show it as a spec";
  assert.deepEqual(checkSpecs(pages), [{ pagePath: SAFETY_PATH, message }]);
});

test('a spec is on the page of its topic, and not in the Document Overview', () => {
  assertProblem(INDEX_PATH, '`SAFE`', '`MOVE`', 'must look like PRJ.MOVE.001');
  assertProblem(SAFETY_PATH, '[#specs]\n== Specs\n\n', '', 'in the Document Overview is not shown');
  assertProblem(INDEX_PATH, '=== Template', '=== PRJ.PROD.002: Go', 'must be on the page of its topic');
});

test('every topic has one complete row in the table of the index page', () => {
  assertProblem(INDEX_PATH, 'xref:safety.adoc', 'xref:other.adoc', 'not in the table');
  assertProblem(INDEX_PATH, '=== Document structure', 'See xref:safety.adoc[Safety].', 'more than one link to safety.adoc');
  assertProblem(INDEX_PATH, '| `SAFE`', '| SAFE', 'must have a title, a topic and a code');
});

test('the index page explains the same statuses as the script accepts, and has no other list like it', () => {
  assertProblem(INDEX_PATH, 'Changed::', 'Modified::', 'must be the statuses');
  assertProblem(INDEX_PATH, '=== Document structure', 'Product:: A machine.', 'must be the statuses');
});

test('the status, the dates and the overarching specs of a spec are correct', () => {
  assertProblem(SAFETY_PATH, 'status=new', 'status=done', "unknown status 'done'");
  assertProblem(SAFETY_PATH, 'revision=2026-01-02', 'revision=2026-02-30', 'date 2026-02-30 does not exist');
  assertProblem(SAFETY_PATH, '2026-01-01::', '2026-02-30::', 'date 2026-02-30 does not exist');
  assertProblem(SAFETY_PATH, 'parents="PRJ.PROD.001"', 'parents="PRJ.PROD.009"', 'PRJ.PROD.009 does not exist');
  assertProblem(SAFETY_PATH, '.History', 'History', 'does not follow the template');
});

test('overarching specs do not lead back to the same spec', () => {
  const loopMessage = 'PRJ.SAFE.001: its overarching specs lead back to itself';
  assertProblem(SAFETY_PATH, 'parents="PRJ.PROD.001"', 'parents="PRJ.SAFE.001"', loopMessage);
  assertProblem(PRODUCT_PATH, 'parents=""', 'parents="PRJ.SAFE.001"', loopMessage);
});

test('a spec can change without a line in its history', () => {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, 'revision=2026-01-02', 'revision=2026-01-03');
  assert.deepEqual(checkSpecs(pages), []);
});

test('a link goes to a file and chapter that exist', () => {
  const pageText = '[#specs]\n== Specs\n<<specs,Specs>> <<other,Other>> xref:README.adoc[a] xref:b.adoc[b] link:https://example.com[c]';
  const messages = checkLinks(SAFETY_PATH, pageText, filePath => filePath === INDEX_PATH).map(problem => problem.message);
  assert.deepEqual(messages, ['broken link: b.adoc', 'link to a missing chapter: other']);
});

/** Returns the messages about a page with the given text, when a.png is the only file that exists. */
function checkImages(pageText: string): string[] {
  const isExistingImage = (filePath: string) => filePath === `${SPEC_FOLDER}/a.png`;
  return checkLinks(SAFETY_PATH, pageText, isExistingImage).map(problem => problem.message);
}

test('an image that exists is not a problem', () => {
  assert.deepEqual(checkImages('image::a.png[A]'), []);
});

test('a missing image on its own line is a problem', () => {
  assert.deepEqual(checkImages('image::b.png[B]'), ['missing image: b.png']);
});

test('a missing image inside a sentence is a problem', () => {
  assert.deepEqual(checkImages('See image:b.png[B] here.'), ['missing image: b.png']);
});

test('an image with a web address is not checked', () => {
  assert.deepEqual(checkImages('image::https://example.com/c.png[C]'), []);
});

test('code blocks do not count as text', () => {
  assert.equal(removeCodeBlocks('a\n----\n== B\n----\nc\n'), 'a\n\nc\n');
});

test('two specs cannot have the same code', () => {
  const pages = createCorrectPages();
  const specText = (pages.get(SAFETY_PATH) ?? '').split('== Specs\n')[1] ?? '';
  pages.set(SAFETY_PATH, pages.get(SAFETY_PATH) + specText);
  assert.deepEqual(checkSpecs(pages), [{ pagePath: SAFETY_PATH, message: 'PRJ.SAFE.001: code is used twice' }]);
});

test('an overarching spec is only active when the specs below it are active or dropped', () => {
  const pages = replaceOnPage(createCorrectPages(), PRODUCT_PATH, 'status=new', 'status=active');
  const message = "PRJ.PROD.001: can't be active, because PRJ.SAFE.001 is new";
  assert.deepEqual(checkSpecs(pages), [{ pagePath: PRODUCT_PATH, message }]);
  assert.deepEqual(checkSpecs(replaceOnPage(pages, SAFETY_PATH, 'status=new', 'status=active')), []);
  assert.deepEqual(checkSpecs(replaceOnPage(pages, SAFETY_PATH, 'status=new', 'status=dropped')), []);
});
