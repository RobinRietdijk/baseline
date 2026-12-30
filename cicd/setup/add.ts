/** Adds the baseline to a project that already exists, without changing the files that are there. */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fillFolder, SETUP_FOLDERS } from './fill-folder.ts';
import { listGitPaths, runGit, withFilesOf } from './git.ts';
import { type ProjectNames } from './names.ts';
import { RECORD_FILE, writeRecord } from './record.ts';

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
 * Copies the files of the current commit of the baseline folder that the project doesn't have, with the names of the project filled in.
 * It makes no commit.
 */
export function addBaseline(projectFolder: string, baselineFolder: string, names: ProjectNames): AddResult {
  if (existsSync(join(projectFolder, RECORD_FILE))) throw new Error('The project already has the baseline. Update it instead.');
  if (runGit(projectFolder, 'status', '--porcelain') !== '') throw new Error('The project has changes that are not committed yet.');

  // Capitals don't count: a project with Readme.md must not get a second README.md. A path can also be a file here and a folder there.
  const ownPaths = new Map(listFiles(projectFolder).map(path => [path.toLowerCase(), path]));
  const findOwnPath = (path: string): string | undefined => {
    const parents = path.split('/').map((_, i, parts) => parts.slice(0, i + 1).join('/'));
    const ownPath = parents.map(parent => ownPaths.get(parent.toLowerCase())).find(found => found !== undefined);
    return ownPath ?? (existsSync(join(projectFolder, path)) ? path : undefined);
  };

  const added: string[] = [];
  const different: string[] = [];
  // Git ignores this folder in the baseline, and it is deleted together with the copy of the baseline.
  const baselineVersions = join(baselineFolder, 'out/different');
  rmSync(baselineVersions, { recursive: true, force: true });

  withFilesOf(baselineFolder, 'HEAD', filesFolder => {
    fillFolder(filesFolder, names);
    for (const setupFolder of SETUP_FOLDERS) rmSync(join(filesFolder, setupFolder), { recursive: true, force: true });
    for (const path of listFiles(filesFolder).filter(filePath => existsSync(join(filesFolder, filePath)))) {
      const ownPath = findOwnPath(path);
      if (ownPath === undefined) {
        copyFile(join(filesFolder, path), join(projectFolder, path));
        added.push(path);
      } else if (ownPath !== path || !readFileSync(join(filesFolder, path)).equals(readFileSync(join(projectFolder, path)))) {
        copyFile(join(filesFolder, path), join(baselineVersions, path));
        different.push(ownPath);
      }
    }
  });

  writeRecord(projectFolder, { commit: runGit(baselineFolder, 'rev-parse', 'HEAD'), names });
  const ignored = listGitPaths(projectFolder, 'ls-files', '-z', '--others', '--ignored', '--exclude-standard', '--', RECORD_FILE, ...added);
  return { added, ignored, different: [...new Set(different)], baselineVersions };
}
