/** Makes small repos for the tests: one with a baseline, and one with a project that was made from it. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { runGit } from './git.ts';
import { type ProjectNames } from './names.ts';
import { writeRecord } from './record.ts';

export const NAMES: ProjectNames = { specCode: 'SHOP', projectName: 'Web shop', repository: 'my-account/web-shop' };

/** Makes an empty folder that is deleted after the tests. */
export function createFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), 'test-'));
  process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

/** The files of a repo, by their path. */
type Files = Record<string, string>;

/** Writes the files in a repo, commits them, and returns the commit. */
export function commitFiles(folder: string, files: Files): string {
  for (const [filePath, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, filePath)), { recursive: true });
    writeFileSync(join(folder, filePath), text);
  }
  runGit(folder, 'add', '--all');
  runGit(folder, 'commit', '--quiet', '--allow-empty', '--message', 'Change');
  return runGit(folder, 'rev-parse', 'HEAD');
}

/** Makes a repo with the files in its first commit, and returns its folder. */
export function createRepo(files: Files, format = 'sha1'): string {
  const folder = createFolder();
  runGit(folder, 'init', '--quiet', '--initial-branch=main', `--object-format=${format}`);
  runGit(folder, 'config', 'user.name', 'Test');
  runGit(folder, 'config', 'user.email', 'test@localhost');
  runGit(folder, 'config', 'commit.gpgsign', 'false');
  commitFiles(folder, files);
  return folder;
}

/** Makes a project with the files, that was made from the current version of the baseline. */
export function createProject(baselineFolder: string, files: Files, names = NAMES): string {
  const projectFolder = createRepo(files);
  writeRecord(projectFolder, { commit: runGit(baselineFolder, 'rev-parse', 'HEAD'), names });
  commitFiles(projectFolder, {});
  return projectFolder;
}
