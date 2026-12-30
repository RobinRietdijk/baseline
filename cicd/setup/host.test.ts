/** Tests for host.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitTextToHost } from './host.ts';

const LINES = 'a\n<!-- github:start -->\nhub\n<!-- github:end -->\n<!-- gitlab:start\nlab\ngitlab:end -->\nb\n';
const IN_A_LINE = '| <!-- github:start -->hub<!-- github:end --><!-- gitlab:start lab gitlab:end --> |\n';
const ASCIIDOC = 'a\n\nifdef::env-github[]\nhub\nendif::[]\n\nifdef::env-gitlab[]\nlab\nendif::[]\n\nb\n';
const JSON5 = '{\n  // github:start\n  hub: 1,\n  // github:end\n  both: 1,\n}\n';

test('a project on GitHub gets the lines for GitHub', () => {
  assert.equal(fitTextToHost(LINES, 'github'), 'a\nhub\nb\n');
});

test('a project on GitLab gets the lines for GitLab', () => {
  assert.equal(fitTextToHost(LINES, 'gitlab'), 'a\nlab\nb\n');
});

test('a project on GitHub gets the part of a line for GitHub', () => {
  assert.equal(fitTextToHost(IN_A_LINE, 'github'), '| hub |\n');
});

test('a project on GitLab gets the part of a line for GitLab', () => {
  assert.equal(fitTextToHost(IN_A_LINE, 'gitlab'), '| lab |\n');
});

test('a part at the end of a line keeps the end of that line', () => {
  assert.equal(fitTextToHost('a<!-- github:start --> hub<!-- github:end -->\nb\n', 'gitlab'), 'a\nb\n');
});

test('a project on GitHub gets the AsciiDoc for GitHub', () => {
  assert.equal(fitTextToHost(ASCIIDOC, 'github'), 'a\n\nifdef::env-github[]\nhub\nendif::[]\n\nb\n');
});

test('a project on GitLab gets the AsciiDoc for GitLab', () => {
  assert.equal(fitTextToHost(ASCIIDOC, 'gitlab'), 'a\n\nifdef::env-gitlab[]\nlab\nendif::[]\n\nb\n');
});

test('a project on GitHub gets the settings of Renovate for GitHub', () => {
  assert.equal(fitTextToHost(JSON5, 'github'), '{\n  hub: 1,\n  both: 1,\n}\n');
});

test('a project on GitLab gets no settings of Renovate for GitHub', () => {
  assert.equal(fitTextToHost(JSON5, 'gitlab'), '{\n  both: 1,\n}\n');
});

for (const [githubWord, gitlabWord] of [['Pull requests', 'Merge requests'], ['a pull request', 'a merge request'], ['a pull\nrequest', 'a merge\nrequest'], ['feature/GH-43-name', 'feature/GL-43-name']] as const) {
  test(`on GitLab, ${JSON.stringify(githubWord)} is called ${JSON.stringify(gitlabWord)}`, () => {
    assert.equal(fitTextToHost(githubWord, 'gitlab'), gitlabWord);
  });
}

test('the layout of a project on GitLab leaves out the folders of GitHub', () => {
  assert.equal(fitTextToHost('.github/workflows/    the pipeline\ncicd/    scripts\n', 'gitlab'), 'cicd/    scripts\n');
});
