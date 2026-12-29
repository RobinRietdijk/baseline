/** Checks that the title, the branch and the commits of a pull request have the code of its issue, as the git skill says. */

/** The start of the code of every issue. The number of the issue follows. */
export const CODE_START = 'GH-';
/** The start of the line in a description that says why the names can't follow the rules. */
export const EXCEPTION_START = 'Names not checked:';
/** Tools that choose the names of their pull requests themselves. */
const TOOL_AUTHORS = ['dependabot[bot]'];
/** Places with instructions or specs. A change there is never trivial, also when the file looks like documentation. */
const PLACES_THAT_NEED_A_CODE = /^(?:\.claude|\.github|documents\/spec)\/|(?:^|\/)CLAUDE\.md$/;
const REVERT_START = /^(?:Revert|Reapply) "/;
/** GitHub names the branch of a revert after the old branch, such as revert-12-feature/GH-43-short-name. */
const REVERT_BRANCH_START = /^revert-\d+-/;

/** A pull request, or a branch that has none yet. */
export interface Change {
  /** Empty when there is no pull request yet. */
  title: string;
  branchName: string;
  /** The first line of every commit, without merges. */
  commitTitles: string[];
  changedFiles: string[];
}

/** Returns why the names don't have to follow the rules, or undefined when they do. */
export function findException(author: string, description: string): string | undefined {
  if (TOOL_AUTHORS.includes(author)) return `${author} chooses its own names`;
  return description.match(new RegExp(`^${EXCEPTION_START} *(\\S.*)$`, 'm'))?.[1];
}

/** Returns the code of the issue in a title, or undefined when it isn't in the right place. */
function readCodeInTitle(title: string): string | undefined {
  return title.match(`^${CODE_START}\\d+(?=: \\S)`)?.[0];
}

/** Returns the code of the issue in the name of a branch, or undefined when it isn't in the right place. */
function readCodeInBranch(branchName: string): string | undefined {
  return branchName.match(`^(?:feature|bugfix)/(${CODE_START}\\d+)-\\S+$`)?.[1];
}

/** Returns the code that most names have, or the first of them when more codes are used as often. */
function findMostUsedCode(codes: string[]): string | undefined {
  const countUses = (code: string) => codes.filter(otherCode => otherCode === code).length;
  return codes.toSorted((firstCode, secondCode) => countUses(secondCode) - countUses(firstCode))[0];
}

/** Returns whether a change in this file can be trivial. */
function isDocumentation(filePath: string): boolean {
  return /\.(?:md|adoc)$/.test(filePath) && !PLACES_THAT_NEED_A_CODE.test(filePath);
}

/** Finds mistakes in names without any code, which are only allowed when the change is trivial. */
function checkNamesWithoutCode(titles: string[], branchNames: string[], changedFiles: string[]): string[] {
  const messages: string[] = [];
  const otherFiles = changedFiles.filter(filePath => !isDocumentation(filePath));
  if (titles.length > 0 && otherFiles.length > 0) {
    messages.push(
      `there is no code such as ${CODE_START}43 in the names, but the change is not trivial, because it changes ${otherFiles.join(', ')}`,
    );
  }
  const wrongBranchNames = branchNames.filter(branchName => !/^(?:feature|bugfix)\/\S+$/.test(branchName));
  return [...messages, ...wrongBranchNames.map(name => `the branch '${name}' must look like 'feature/short-name' or 'bugfix/short-name'`)];
}

/** Finds the names that don't have the code of the issue. The code that most names have is the right one. */
export function checkNames({ title, branchName, commitTitles, changedFiles }: Change): string[] {
  // Git and GitHub choose the names of a revert, after the work that it takes back. That can belong to another issue, or to none.
  const isRevert = (name: string) => REVERT_START.test(name);
  const titles = title === '' || isRevert(title) ? [] : [title];
  const branchNames = REVERT_BRANCH_START.test(branchName) ? [] : [branchName];
  const ownCommitTitles = commitTitles.filter(commitTitle => !isRevert(commitTitle));

  const foundCodes = [...titles.map(readCodeInTitle), ...branchNames.map(readCodeInBranch), ...ownCommitTitles.map(readCodeInTitle)];
  const code = findMostUsedCode(foundCodes.filter(foundCode => foundCode !== undefined));
  if (code === undefined) return checkNamesWithoutCode([...titles, ...ownCommitTitles], branchNames, changedFiles);

  const wrongTitles = titles.filter(name => readCodeInTitle(name) !== code);
  const wrongBranchNames = branchNames.filter(name => readCodeInBranch(name) !== code);
  const wrongCommitTitles = ownCommitTitles.filter(name => readCodeInTitle(name) !== code);
  return [
    ...wrongTitles.map(name => `the title '${name}' must start with '${code}: '`),
    ...wrongBranchNames.map(name => `the branch '${name}' must look like 'feature/${code}-short-name' or 'bugfix/${code}-short-name'`),
    ...wrongCommitTitles.map(name => `the commit '${name}' must start with '${code}: '`),
  ];
}
