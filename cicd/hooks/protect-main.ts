/**
 * Stops Claude from pushing to main. Claude Code starts it before every command, as .claude/settings.json says, and gives it the command as JSON.
 * Exit code 2 stops the command, and Claude reads the message.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { text } from 'node:stream/consumers';
import { type GitQuestions, pushesToMain } from './push-to-main.ts';

/** What Claude Code tells about the command that it wants to run. */
interface HookInput {
  cwd: string;
  tool_input: { command?: string };
}

/** Returns what a git command prints in a folder, or an empty text when it fails. */
function readGit(folder: string, ...gitArguments: string[]): string {
  const { status, stdout } = spawnSync('git', gitArguments, { cwd: folder, encoding: 'utf8' });
  return status === 0 ? stdout.trim() : '';
}

/** Returns the branch that 'git push' goes to: the one that git is set to, or else the one with the same name as the current branch. */
function findPushTarget(folder: string): string {
  const pushBranch = readGit(folder, 'rev-parse', '--symbolic-full-name', '@{push}').replace(/^refs\/remotes\/[^/]+\//, '');
  return pushBranch || readGit(folder, 'branch', '--show-current');
}

/** Returns whether git knows a branch with this name, here or on the remote. */
function isBranch(folder: string, name: string): boolean {
  return readGit(folder, 'for-each-ref', `refs/heads/${name}`, `refs/remotes/*/${name}`) !== '';
}

const { cwd, tool_input }: HookInput = JSON.parse(await text(process.stdin));
// A folder that is not known yet, such as one in a variable, counts as the current folder.
const knownFolder = (folder: string) => (existsSync(folder) ? folder : cwd);
const git: GitQuestions = {
  findPushTarget: folder => findPushTarget(knownFolder(folder)),
  isBranch: (folder, name) => isBranch(knownFolder(folder), name),
};
if (pushesToMain(tool_input.command ?? '', cwd, git)) {
  console.error('This pushes to main. Every change goes to main through a pull request, as the git skill says. Push a branch instead.');
  process.exitCode = 2;
}
