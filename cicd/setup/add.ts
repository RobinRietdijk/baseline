/** Adds the baseline to a project that already exists, without changing the files that are there. */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fillFolder, SETUP_FOLDERS } from './fill-folder.ts';
import { listGitPaths, runGit, withFilesOf } from './git.ts';
import { readLicense } from './license.ts';
import { type ProjectNames } from './names.ts';
import { type BaselineRecord, readRecord, RECORD_FILE, writeRecord } from './record.ts';

/** What happened to the files of the baseline. */
export interface AddResult {
  /** Files that the project didn't have. */
  added: string[];
  /** Added files that the project tells git to ignore, so that they would not be in the commit. */
  ignored: string[];
  /** Files that are different in the project. They did not change. */
  different: string[];
  /** The folder with the version of the baseline of the different files. */
  baselineVersions: string;
}

/** Returns the files in a folder that git doesn't ignore. */
function listFiles(folder: string): string[] {
  return listGitPaths(folder, 'ls-files', '-z', '--cached', '--others', '--exclude-standard');
}

/** Copies a file, and makes the folders for it. */
function copyFile(from: string, to: string): void {
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
}

/**
 * Returns a function that finds what the project has in the place of a path. Capitals don't count: a project with Readme.md or Documents/ must
 * not get a second README.md or documents/. A path can also be a file in one and a folder in the other.
 */
function createFinder(projectFolder: string): (path: string) => string | undefined {
  const files = listFiles(projectFolder);
  const folders = new Set(files.flatMap(path => getParents(path)));
  const ownFiles = new Map(files.map(path => [path.toLowerCase(), path]));
  const ownFolders = new Map([...folders].map(path => [path.toLowerCase(), path]));
  return path => {
    for (const parent of getParents(path)) {
      const own = ownFiles.get(parent.toLowerCase()) ?? (folders.has(parent) ? undefined : ownFolders.get(parent.toLowerCase()));
      if (own !== undefined) return own;
    }
    return ownFiles.get(path.toLowerCase()) ?? (existsSync(join(projectFolder, path)) ? path : undefined);
  };
}

/** Returns the folders that a path is in, from the outside to the inside. */
function getParents(path: string): string[] {
  const parts = path.split('/').slice(0, -1);
  return parts.map((_, i) => parts.slice(0, i + 1).join('/'));
}

/** Compares the project with a commit of the baseline, and gives the files that it doesn't have to a function. The project itself doesn't change. */
function compare(projectFolder: string, baselineFolder: string, { commit, names }: BaselineRecord, onMissing: (path: string, from: string) => void):
  Pick<AddResult, 'different' | 'baselineVersions'> {
  const findOwnPath = createFinder(projectFolder);
  const different = new Set<string>();
  // Git ignores this folder in the baseline, and it is deleted together with the copy of the baseline.
  const baselineVersions = join(baselineFolder, 'out/different');
  rmSync(baselineVersions, { recursive: true, force: true });

  withFilesOf(baselineFolder, commit, filesFolder => {
    fillFolder(filesFolder, names, readLicense(filesFolder));
    for (const setupFolder of SETUP_FOLDERS) rmSync(join(filesFolder, setupFolder), { recursive: true, force: true });
    for (const path of listFiles(filesFolder).filter(filePath => existsSync(join(filesFolder, filePath)))) {
      const from = join(filesFolder, path);
      const ownPath = findOwnPath(path);
      if (ownPath === undefined) {
        onMissing(path, from);
      } else if (ownPath !== path || !readFileSync(from).equals(readFileSync(join(projectFolder, path)))) {
        copyFile(from, join(baselineVersions, path));
        different.add(ownPath);
      }
    }
  });
  return { different: [...different], baselineVersions };
}

/**
 * Copies the files of the current commit of the baseline folder that the project doesn't have, with the names of the project filled in.
 * It makes no commit.
 */
export function addBaseline(projectFolder: string, baselineFolder: string, names: ProjectNames): AddResult {
  if (existsSync(join(projectFolder, RECORD_FILE))) throw new Error('The project already has the baseline. Update it instead.');
  if (runGit(projectFolder, 'status', '--porcelain') !== '') throw new Error('The project has changes that are not committed yet.');

  const record = { commit: runGit(baselineFolder, 'rev-parse', 'HEAD'), names };
  const added: string[] = [];
  const result = compare(projectFolder, baselineFolder, record, (path, from) => {
    copyFile(from, join(projectFolder, path));
    added.push(path);
  });
  writeRecord(projectFolder, record);
  const ignored = listGitPaths(projectFolder, 'ls-files', '-z', '--others', '--ignored', '--exclude-standard', '--', RECORD_FILE, ...added);
  return { added, ignored, ...result };
}

/**
 * Finds the different files again, for a project that already has the files of the baseline. It uses the version that the project remembers,
 * and changes nothing in the project.
 */
export function findDifferent(projectFolder: string, baselineFolder: string): Pick<AddResult, 'different' | 'baselineVersions'> {
  return compare(projectFolder, baselineFolder, readRecord(projectFolder), () => {});
}
