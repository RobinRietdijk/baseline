/** Remembers in the project from which version of the baseline it was made, so that it can get later improvements. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runGit, saveFiles, tryGit, withFilesOf } from './git.ts';
import { type ProjectNames } from './names.ts';

export const RECORD_FILE = '.baseline.json';

/** What the project remembers about the baseline. */
export interface BaselineRecord {
  /** The commit on main of the baseline that the project has all changes of. */
  commit: string;
  /** The names that the setup filled in. */
  names: ProjectNames;
}

/** Returns what the project in the folder remembers about the baseline. */
export function readRecord(folder: string): BaselineRecord {
  return JSON.parse(readFileSync(join(folder, RECORD_FILE), 'utf8'));
}

/** Saves in the project what it must remember about the baseline. */
export function writeRecord(folder: string, record: BaselineRecord): void {
  writeFileSync(join(folder, RECORD_FILE), `${JSON.stringify(record, null, 2)}\n`);
}

/** A version of the baseline that a project was made from. */
export interface FoundVersion {
  commit: string;
  /** Whether the version was chosen by its date, because no version has the same files. It can then be another one. */
  isGuess: boolean;
}

/**
 * Returns the commit of the baseline that a project was made from. Both folders have a repo, and the one with the baseline is up to date.
 * 'Use this template' copies the files but not the history. So the right commit is the one with exactly the files of the first commit
 * of the project. When there is none, it is the newest one from before that first commit.
 */
export function findBaselineCommit(projectFolder: string, baselineFolder: string): FoundVersion {
  const projectCommits = runGit(projectFolder, 'rev-list', 'HEAD').split('\n');
  // A project that was made with 'git clone' has the commits of the baseline itself.
  const sharedCommit = projectCommits.find(commit => tryGit(baselineFolder, 'merge-base', '--is-ancestor', commit, 'HEAD'));
  if (sharedCommit) return { commit: sharedCommit, isGuess: false };

  const firstCommit = projectCommits.at(-1) ?? 'HEAD';
  const files = withFilesOf(projectFolder, firstCommit, filesFolder => saveFiles(baselineFolder, filesFolder));
  const versions = runGit(baselineFolder, 'log', '--first-parent', '--format=%H %T').split('\n').map(line => line.split(' '));
  const sameFiles = versions.find(([, versionFiles]) => versionFiles === files)?.[0];
  if (sameFiles) return { commit: sameFiles, isGuess: false };
  const date = runGit(projectFolder, 'log', '-1', '--format=%cI', firstCommit);
  const newestBefore = runGit(baselineFolder, 'rev-list', '-1', '--first-parent', `--before=${date}`, 'HEAD');
  return { commit: newestBefore || runGit(baselineFolder, 'rev-parse', 'HEAD'), isGuess: true };
}
