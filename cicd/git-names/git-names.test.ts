/** Tests for git-names.ts. Every test changes one thing in a pull request with correct names. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkNames, CODE_START, EXCEPTION_START, findException, type Change } from './git-names.ts';

const CODE = `${CODE_START}43`;
const OTHER_CODE = `${CODE_START}44`;

/** Returns the mistakes in a pull request with correct names after one or more changes. */
function checkChange(change: Partial<Change>): string[] {
  return checkNames({
    title: `${CODE}: Stop the motor`,
    branchName: `feature/${CODE}-stop-motor`,
    commitTitles: [`${CODE}: Add the button`, `${CODE}: Stop after a press`],
    changedFiles: ['motor.txt'],
    ...change,
  });
}

/** Returns the mistakes in a pull request without any code, after one or more changes. */
function checkChangeWithoutCode(change: Partial<Change>): string[] {
  return checkChange({
    title: 'Fix a typo',
    branchName: 'bugfix/typo',
    commitTitles: ['Fix a typo'],
    changedFiles: ['README.md'],
    ...change,
  });
}

test('names with the same code have no mistakes', () => {
  assert.deepEqual(checkChange({}), []);
});

for (const title of ['Stop the motor', `${CODE} Stop the motor`, `${CODE}: `, `Stop the motor (${CODE})`, `${CODE.toLowerCase()}: Stop`]) {
  test(`the title '${title}' is a mistake`, () => {
    assert.deepEqual(checkChange({ title }), [`the title '${title}' must start with '${CODE}: '`]);
  });
}

for (const branchName of ['stop-motor', `${CODE}-stop-motor`, `feature/${CODE}`, 'feature/stop-motor', `feature/${OTHER_CODE}-stop`, `claude/${CODE}-stop`]) {
  test(`the branch '${branchName}' is a mistake`, () => {
    const message = `the branch '${branchName}' must look like 'feature/${CODE}-short-name' or 'bugfix/${CODE}-short-name'`;
    assert.deepEqual(checkChange({ branchName }), [message]);
  });
}

test('a branch for a repair has another start', () => {
  assert.deepEqual(checkChange({ branchName: `bugfix/${CODE}-stop-motor` }), []);
});

test('a commit without the code is a mistake', () => {
  assert.deepEqual(checkChange({ commitTitles: ['Fix it'] }), [`the commit 'Fix it' must start with '${CODE}: '`]);
});

test('a commit with the code of another issue is a mistake', () => {
  const commitTitle = `${OTHER_CODE}: Fix it`;
  assert.deepEqual(checkChange({ commitTitles: [commitTitle] }), [`the commit '${commitTitle}' must start with '${CODE}: '`]);
});

test('a branch without a pull request has no title to check', () => {
  assert.deepEqual(checkChange({ title: '' }), []);
});

test('a title with the code of another issue is a mistake, and not the other names', () => {
  const title = `${OTHER_CODE}: Stop the motor`;
  assert.deepEqual(checkChange({ title }), [`the title '${title}' must start with '${CODE}: '`]);
});

for (const oldBranchName of [`feature/${CODE}-stop-motor`, `revert-12-feature/${CODE}-stop-motor`, 'dependabot/npm_and_yarn/motor-2.0.0']) {
  test(`a revert of the branch '${oldBranchName}' on GitHub has no mistakes`, () => {
    const title = 'Revert "Old title"';
    assert.deepEqual(checkChange({ title, branchName: `revert-13-${oldBranchName}`, commitTitles: [title] }), []);
  });
}

for (const commitTitle of [`Revert "${OTHER_CODE}: Add a light"`, `Reapply "${OTHER_CODE}: Add a light"`, 'Revert "Merge pull request #12"']) {
  test(`the commit '${commitTitle}' can be a part of other work`, () => {
    assert.deepEqual(checkChange({ commitTitles: [`${CODE}: Add the button`, commitTitle] }), []);
  });
}

test('other work on the branch of a revert needs a code', () => {
  const change = { title: 'Revert "Old title"', branchName: 'revert-12-old', commitTitles: ['Revert "Old title"', 'Fix it'] };
  const message = `there is no code such as ${CODE} in the names, but the change is not trivial, because it changes motor.txt`;
  assert.deepEqual(checkChange(change), [message]);
});

test('a change of only documentation needs no code', () => {
  assert.deepEqual(checkChangeWithoutCode({}), []);
});

test('the branch of a change without a code still says which kind of change it is', () => {
  const message = "the branch 'typo' must look like 'feature/short-name' or 'bugfix/short-name'";
  assert.deepEqual(checkChangeWithoutCode({ branchName: 'typo' }), [message]);
});

for (const changedFile of ['motor.txt', 'documents/spec/product.adoc', '.claude/skills/git/SKILL.md', '.github/pull_request_template.md', 'CLAUDE.md']) {
  test(`a change of ${changedFile} needs a code`, () => {
    const message = `there is no code such as ${CODE} in the names, but the change is not trivial, because it changes ${changedFile}`;
    assert.deepEqual(checkChangeWithoutCode({ changedFiles: ['README.md', changedFile] }), [message]);
  });
}

test('a tool chooses its own names', () => {
  assert.equal(findException('dependabot[bot]', ''), 'dependabot[bot] chooses its own names');
});

test('the names of a person are checked', () => {
  assert.equal(findException('somebody', 'The goal.'), undefined);
});

test('a line in the description gives the reason for an exception', () => {
  assert.equal(findException('somebody', `The goal.\r\n\r\n${EXCEPTION_START} old branch\r\n`), 'old branch');
});

test('an exception without a reason does not count', () => {
  assert.equal(findException('somebody', `${EXCEPTION_START}\nThe goal.`), undefined);
});
