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

/** Returns the code of the issue in a title, or undefined when it isn't in the right place. A revert has the code of what it takes back. */
function readCodeInTitle(title: string): string | undefined {
  const codePattern = REVERT_START.test(title) ? `${CODE_START}\\d+` : `^${CODE_START}\\d+(?=: \\S)`;
  return title.match(codePattern)?.[0];
}

/** Returns the code of the issue in the name of a branch, or undefined when it isn't in the right place. */
function readCodeInBranch(branchName: string): string | undefined {
  // GitHub names the branch of a revert after the old branch, such as revert-12-feature/GH-43-short-name.
  return branchName.match(`^(?:revert-\\d+-)?(?:feature|bugfix)/(${CODE_START}\\d+)-\\S+$`)?.[1];
}

/** Returns whether a change in this file can be trivial. */
function isDocumentation(filePath: string): boolean {
  return /\.(?:md|adoc)$/.test(filePath) && !PLACES_THAT_NEED_A_CODE.test(filePath);
}

/** Finds mistakes in a change without any code, which is only allowed when the change is trivial. */
function checkNamesWithoutCode({ branchName, changedFiles }: Change): string[] {
  const messages: string[] = [];
  const otherFiles = changedFiles.filter(filePath => !isDocumentation(filePath));
  if (otherFiles.length > 0) {
    messages.push(
      `there is no code such as ${CODE_START}43 in the names, but the change is not trivial, because it changes ${otherFiles.join(', ')}`,
    );
  }
  if (!/^(?:revert-\d+-)?(?:feature|bugfix)\/\S+$/.test(branchName)) {
    messages.push(`the branch '${branchName}' must look like 'feature/short-name' or 'bugfix/short-name'`);
  }
  return messages;
}

/** Finds the names that don't have the code of the issue. The first code in the title, the branch or the commits is the right one. */
export function checkNames(change: Change): string[] {
  const { branchName, commitTitles } = change;
  const titles = change.title === '' ? [] : [change.title];
  const branchCode = readCodeInBranch(branchName);
  const code = [...titles.map(readCodeInTitle), branchCode, ...commitTitles.map(readCodeInTitle)].find(foundCode => foundCode !== undefined);
  if (code === undefined) return checkNamesWithoutCode(change);

  const hasOtherCode = (title: string) => readCodeInTitle(title) !== code;
  return [
    ...titles.filter(hasOtherCode).map(title => `the title '${title}' must start with '${code}: '`),
    ...(branchCode === code ? [] : [`the branch '${branchName}' must look like 'feature/${code}-short-name' or 'bugfix/${code}-short-name'`]),
    ...commitTitles.filter(hasOtherCode).map(commitTitle => `the commit '${commitTitle}' must start with '${code}: '`),
  ];
}
