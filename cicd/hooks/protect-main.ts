/**
 * Stops Claude from pushing to main. Claude Code starts it before every command, as .claude/settings.json says, and gives it the command as JSON.
 * Exit code 2 stops the command, and Claude reads the message.
 */
import { spawnSync } from 'node:child_process';
import { text } from 'node:stream/consumers';
import { pushesToMain } from './push-to-main.ts';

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

const { cwd, tool_input }: HookInput = JSON.parse(await text(process.stdin));
if (pushesToMain(tool_input.command ?? '', cwd, findPushTarget)) {
  console.error('This pushes to main. Every change goes to main through a pull request, as the git skill says. Push a branch instead.');
  process.exitCode = 2;
}
