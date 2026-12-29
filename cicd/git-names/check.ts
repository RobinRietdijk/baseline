/**
 * Checks the names of a pull request, prints the mistakes and fails when there are any. It needs no packages.
 *
 *     node cicd/git-names/check.ts --title "GH-43: Stop the motor"
 *
 * Without other options, it compares the branch that you are on with origin/main. A branch in a stack needs --base with the branch below it.
 */
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { checkNames, EXCEPTION_START, findException } from './git-names.ts';

/** Returns the parts of what a git command prints, which end with the separator. Stops with an error when the command fails. */
function readGitOutput(separator: string, ...gitArguments: string[]): string[] {
  const output = execFileSync('git', gitArguments, { cwd: `${import.meta.dirname}/../..`, encoding: 'utf8', maxBuffer: Infinity });
  return output.split(separator).filter(outputPart => outputPart !== '');
}

const { values: options } = parseArgs({
  options: {
    title: { type: 'string', default: '' },
    description: { type: 'string', default: '' },
    author: { type: 'string', default: '' },
    branch: { type: 'string' },
    base: { type: 'string', default: 'origin/main' },
    head: { type: 'string', default: 'HEAD' },
  },
});

const exception = findException(options.author, options.description);
if (exception !== undefined) {
  console.log(`The names are not checked: ${exception}`);
  process.exit(0);
}

const mistakes = checkNames({
  title: options.title,
  branchName: options.branch ?? readGitOutput('\n', 'branch', '--show-current')[0] ?? '',
  commitTitles: readGitOutput('\n', 'log', '--no-merges', '--format=%s', `${options.base}..${options.head}`),
  // Without -z, git changes the letters with accents in the names of files.
  changedFiles: readGitOutput('\0', 'diff', '--name-only', '-z', `${options.base}...${options.head}`),
});
for (const mistake of mistakes) console.log(mistake);
if (mistakes.length > 0) {
  console.log(`\nThe git skill in .claude/skills/git/SKILL.md says how to correct a name. If that is impossible, write a line in the description`);
  console.log(`of the pull request that starts with '${EXCEPTION_START}' and gives the reason.`);
  process.exitCode = 1;
} else {
  console.log('The names follow the rules.');
}
