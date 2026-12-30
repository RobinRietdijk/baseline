/** Runs git in a folder. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** Runs git, and returns what it prints. It stops with an error when git fails. */
export function runGit(folder: string, ...gitArguments: string[]): string {
  // Without maxBuffer, a list of about 20,000 files is already too long.
  return execFileSync('git', gitArguments, { cwd: folder, encoding: 'utf8', maxBuffer: Infinity }).trim();
}

/** Runs git, and returns whether it worked. What git prints is not shown. */
export function tryGit(folder: string, ...gitArguments: string[]): boolean {
  try {
    execFileSync('git', gitArguments, { cwd: folder, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/** Returns the paths that a git command prints with -z. Without -z, git changes the letters with accents in them. */
export function listGitPaths(folder: string, ...gitArguments: string[]): string[] {
  return runGit(folder, ...gitArguments).split('\0').filter(filePath => filePath !== '');
}

/** Gives a new folder with the files of a commit to a function, returns what that gives, and deletes the folder. */
export function withFilesOf<T>(repoFolder: string, commit: string, useFolder: (filesFolder: string) => T): T {
  const filesFolder = mkdtempSync(join(tmpdir(), 'baseline-'));
  try {
    runGit(repoFolder, 'worktree', 'add', '--quiet', '--detach', filesFolder, commit);
    return useFolder(filesFolder);
  } finally {
    tryGit(repoFolder, 'worktree', 'remove', '--force', filesFolder);
    rmSync(filesFolder, { recursive: true, force: true });
  }
}

/**
 * Saves all files of another folder in a repo, without changing the files or commits there, and returns the code of these files together.
 * It is the only way to compare or exchange files, because the baseline and the project can use a different kind of code (SHA-1 or SHA-256).
 */
export function saveFiles(repoFolder: string, filesFolder: string): string {
  const indexFolder = mkdtempSync(join(tmpdir(), 'baseline-'));
  const env = {
    ...process.env,
    GIT_DIR: runGit(repoFolder, 'rev-parse', '--absolute-git-dir'),
    GIT_WORK_TREE: filesFolder,
    GIT_INDEX_FILE: join(indexFolder, 'index'),
  };
  try {
    execFileSync('git', ['add', '--all'], { cwd: filesFolder, env, stdio: 'ignore' });
    return execFileSync('git', ['write-tree'], { cwd: filesFolder, env, encoding: 'utf8' }).trim();
  } finally {
    rmSync(indexFolder, { recursive: true, force: true });
  }
}
