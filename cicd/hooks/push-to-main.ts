/** Finds commands that push to the branch main. */
import { homedir } from 'node:os';
import { resolve } from 'node:path';

/** What the hook must ask git about the repo in a folder. */
export interface GitQuestions {
  /** Returns the branch that 'git push' without a branch goes to. It is empty when that is not known. */
  findPushTarget: (folder: string) => string;
  /** Returns whether a branch with this name exists, here or on the remote. */
  isBranch: (folder: string, name: string) => boolean;
}

/** What can stand in front of the real command, such as 'sudo', 'timeout 30', 'then' or 'NAME=value'. */
const BEFORE_COMMAND = /^(?:\w+=.*|sudo|command|exec|env|time|nohup|nice|timeout|if|then|else|elif|while|until|do|!|&|-.*|\d+[smh]?)$/;
/** Options that have their value in the next word. */
const GIT_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--config-env']);
const PUSH_OPTIONS_WITH_VALUE = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec']);
/** Options that push every branch, so also main. */
const PUSH_EVERYTHING = /^--(?:all|branches|mirror)$/;

/** A redirect, such as '2>&1' or '>'. The file of the second kind is the next word. */
const REDIRECT = /(?:\d+|&)?(?:[<>]&(?:\d+|-)|<<<|>>|>\||<>|>&|[<>])/;
/** A comment, up to the end of the line. Inside a word, '#' is a normal character. */
const COMMENT = /(?<=^|[\s;|&()])#[^\n]*/;
/** A line that continues on the next one. */
const CONTINUATION = /\\\r?\n/;
/** A word, of which parts can be between quotes. */
const WORD = /(?:"(?:\\[\s\S]|[^"\\])*"|'[^']*'|\\.|[^\s;|&(){}`"'\\<>])+/;
/** What separates two commands. */
const SEPARATOR = /[;|&(){}`\n]/;
const SHELL_PARTS = new RegExp(
  `(?<skipped>${COMMENT.source}|${CONTINUATION.source})|(?<redirect>${REDIRECT.source})|(?<word>${WORD.source})|(?<separator>${SEPARATOR.source})`,
  'g',
);

/** Splits a text of the shell into commands, and each command into words. Text between quotes stays one word. Redirects and comments are left out. */
function splitCommands(shellText: string): string[][] {
  // The lines of a here-document are text, not commands.
  const text = shellText.replace(/<<-?\s*(['"]?)(\w+)\1(.*)\n[\s\S]*?^\s*\2[ \t]*$/gm, '$3');
  const commands: string[][] = [[]];
  let isRedirectFile = false;
  for (const { groups = {} } of text.matchAll(SHELL_PARTS)) {
    const { redirect, word, separator } = groups;
    if (groups.skipped !== undefined) continue;
    if (separator !== undefined) commands.push([]);
    if (word !== undefined && !isRedirectFile) {
      commands.at(-1)?.push(word.replace(/"((?:\\[\s\S]|[^"\\])*)"|'([^']*)'|\\(.)/g, (_, double, single, other) => double ?? single ?? other));
    }
    isRedirectFile = redirect !== undefined && !/&(?:\d+|-)$/.test(redirect);
  }
  return commands;
}

/** Splits the words behind a command into options and other words. The value of an option is left out. */
function splitOptions(words: string[], optionsWithValue: Set<string>): { options: string[]; others: string[] } {
  const options: string[] = [];
  const others: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? '';
    if (word.startsWith('-')) options.push(word);
    else others.push(word);
    if (optionsWithValue.has(word)) i++;
  }
  return { options, others };
}

/** Returns whether a push with these words goes to main. The first word that isn't an option is the remote. */
function goesToMain(pushWords: string[], defaultTarget: string): boolean {
  const { options, others } = splitOptions(pushWords, PUSH_OPTIONS_WITH_VALUE);
  if (options.some(option => PUSH_EVERYTHING.test(option))) return true;
  const hasRemote = !pushWords.some(word => /^--repo(?:=|$)/.test(word));
  const branches = hasRemote ? others.slice(1) : others;
  // With --tags and no branch, only the tags are pushed.
  if (branches.length === 0) return defaultTarget === 'main' && !options.includes('--tags');
  return branches.some(branch => {
    // 'a:b' pushes the branch a to b, and ':' pushes every branch that is on both sides.
    const target = branch.replace(/^\+/, '').split(':').at(-1)?.replace(/^refs\/heads\//, '') ?? '';
    if (target === 'HEAD' || target === '@') return defaultTarget === 'main';
    // A name from a variable or another command isn't known. It is most often the current branch, unless it starts in another way than main.
    const [knownStart = '', ...unknown] = target.split(/[$`]/);
    if (unknown.length > 0) return defaultTarget === 'main' && 'main'.startsWith(knownStart);
    return target === 'main' || target === '*' || branch === ':' || branch === '+:';
  });
}

/** Returns the folder that a path in the shell means, seen from another folder. */
function resolveFolder(folder: string, path: string): string {
  return resolve(folder, path.replace(/^~(?=$|[\\/])/, homedir()));
}

/** Returns the branch that 'git checkout' or 'git switch' with these words goes to, or an empty text when it only changes files. */
function findNewBranch(words: string[], isBranch: (name: string) => boolean): string {
  const name = words.find(word => !word.startsWith('-')) ?? '';
  const isNew = words.some(word => /^(?:-[bBcC]|--create|--force-create|--orphan)$/.test(word));
  return !words.includes('--') && (isNew || isBranch(name)) ? name : '';
}

/**
 * Returns whether a text of the shell has a 'git push' that goes to main. It follows 'cd' and a change of branch in the same text.
 * It only reads the text, so it doesn't see a push inside a script, an alias or a variable.
 */
export function pushesToMain(shellText: string, startFolder: string, git: GitQuestions): boolean {
  let folder = startFolder;
  let newBranch = '';
  for (const words of splitCommands(shellText)) {
    const start = words.findIndex(word => !BEFORE_COMMAND.test(word));
    const [command = '', ...rest] = start < 0 ? [] : words.slice(start);
    if (command === 'cd' && rest[0]) folder = resolveFolder(folder, rest[0]);
    if (!/^(?:.*[\\/])?git(?:\.exe)?$/.test(command)) continue;

    const subcommandAt = rest.findIndex((word, i) => !word.startsWith('-') && !GIT_OPTIONS_WITH_VALUE.has(rest[i - 1] ?? ''));
    const gitOptions = rest.slice(0, subcommandAt);
    const [subcommand, ...subcommandWords] = subcommandAt < 0 ? [] : rest.slice(subcommandAt);
    const otherFolder = gitOptions[gitOptions.indexOf('-C') + 1];
    const gitFolder = gitOptions.includes('-C') && otherFolder ? resolveFolder(folder, otherFolder) : folder;
    if (subcommand === 'checkout' || subcommand === 'switch') {
      newBranch = findNewBranch(subcommandWords, name => git.isBranch(gitFolder, name)) || newBranch;
    }
    if (subcommand === 'push' && goesToMain(subcommandWords, newBranch || git.findPushTarget(gitFolder))) return true;
  }
  return false;
}
