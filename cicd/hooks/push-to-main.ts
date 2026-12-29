/** Finds commands that push to the branch main. */
import { resolve } from 'node:path';

/** Returns the branch that 'git push' without a branch goes to, for a folder. It is empty when that is not known. */
export type PushTarget = (folder: string) => string;

/** What can stand in front of the real command, such as 'sudo', 'timeout 30', 'then' or 'NAME=value'. */
const BEFORE_COMMAND = /^(?:\w+=.*|sudo|command|exec|env|time|nohup|nice|timeout|if|then|else|elif|while|until|do|!|&|-.*|\d+[smh]?)$/;
/** Options that have their value in the next word. */
const GIT_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--config-env']);
const PUSH_OPTIONS_WITH_VALUE = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec']);
/** Options that push every branch, so also main. */
const PUSH_EVERYTHING = /^--(?:all|branches|mirror)$/;

/** Splits a text of the shell into commands, and each command into words. Text between quotes stays one word. */
function splitCommands(shellText: string): string[][] {
  // The lines of a here-document are text, not commands.
  const text = shellText.replace(/<<-?\s*(['"]?)(\w+)\1(.*)\n[\s\S]*?^\s*\2[ \t]*$/gm, '$3').replace(/\\\r?\n/g, ' ');
  const commands: string[][] = [[]];
  for (const [part] of text.matchAll(/(?:"(?:\\.|[^"\\])*"|'[^']*'|\\.|[^\s;|&(){}`"'\\])+|[;|&(){}`\n]/g)) {
    if (/^[;|&(){}`\n]$/.test(part)) commands.push([]);
    else commands.at(-1)?.push(part.replace(/"((?:\\.|[^"\\])*)"|'([^']*)'|\\(.)/g, (_, double, single, other) => double ?? single ?? other));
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
  if (branches.length === 0) return defaultTarget === 'main';
  return branches.some(branch => {
    // 'a:b' pushes the branch a to b, and ':' pushes every branch that is on both sides.
    const target = branch.replace(/^\+/, '').split(':').at(-1)?.replace(/^refs\/heads\//, '') ?? '';
    if (target === 'HEAD' || target === '@') return defaultTarget === 'main';
    return target === 'main' || target === '*' || branch === ':' || branch === '+:';
  });
}

/**
 * Returns whether a text of the shell has a 'git push' that goes to main. It follows 'cd' and a change of branch in the same text.
 * It only reads the text, so it doesn't see a push inside a script, an alias or a variable.
 */
export function pushesToMain(shellText: string, startFolder: string, findPushTarget: PushTarget): boolean {
  let folder = startFolder;
  let newBranch = '';
  for (const words of splitCommands(shellText)) {
    const start = words.findIndex(word => !BEFORE_COMMAND.test(word));
    const [command = '', ...rest] = start < 0 ? [] : words.slice(start);
    if (command === 'cd' && rest[0]) folder = resolve(folder, rest[0]);
    if (!/^(?:.*[\\/])?git(?:\.exe)?$/.test(command)) continue;

    const subcommandAt = rest.findIndex((word, i) => !word.startsWith('-') && !GIT_OPTIONS_WITH_VALUE.has(rest[i - 1] ?? ''));
    const gitOptions = rest.slice(0, subcommandAt);
    const [subcommand, ...subcommandWords] = subcommandAt < 0 ? [] : rest.slice(subcommandAt);
    const otherFolder = gitOptions[gitOptions.indexOf('-C') + 1];
    const gitFolder = gitOptions.includes('-C') && otherFolder ? resolve(folder, otherFolder) : folder;
    if ((subcommand === 'checkout' || subcommand === 'switch') && !subcommandWords.includes('--')) {
      newBranch = subcommandWords.find(word => !word.startsWith('-')) ?? newBranch;
    }
    if (subcommand === 'push' && goesToMain(subcommandWords, newBranch || findPushTarget(gitFolder))) return true;
  }
  return false;
}
