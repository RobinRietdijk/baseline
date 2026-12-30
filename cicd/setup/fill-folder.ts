/** Fills in the names of a project in all files of a folder with the baseline. */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { listGitPaths } from './git.ts';
import { fitFilesToHost } from './host-files.ts';
import { fillNames, type ProjectNames } from './names.ts';

/** The setup itself, which names the placeholders and is deleted at the end. */
export const SETUP_FOLDERS = ['cicd/setup/', '.claude/skills/setup-project/'];

/** The license of the baseline, and its place in a project. The main folder is only for a license that the owner of the project chooses. */
const BASELINE_LICENSE = 'LICENSE';
const LICENSE_IN_PROJECT = 'cicd/LICENSE-baseline';
/** The start of the license in a project, so that nobody takes it for the license of the project itself. */
const LICENSE_NOTE = 'This license is only for the parts of this repo that come from the baseline, https://github.com/RobinRietdijk/baseline.\n'
  + 'It says nothing about the rest of the repo.\n\n';

/** Moves the license of the baseline out of the main folder. When that already happened, a license there is of the project itself, and stays. */
function moveLicense(folder: string): void {
  const [oldPath, newPath] = [join(folder, BASELINE_LICENSE), join(folder, LICENSE_IN_PROJECT)];
  if (!existsSync(oldPath) || existsSync(newPath)) return;
  mkdirSync(dirname(newPath), { recursive: true });
  writeFileSync(newPath, LICENSE_NOTE + readFileSync(oldPath, 'utf8'));
  rmSync(oldPath);
}

/** Fills in the names in one file, and returns whether the file changed. Files that are not text stay the same. */
function fillFile(fullPath: string, names: ProjectNames): boolean {
  const oldText = readFileSync(fullPath, 'utf8');
  if (oldText.includes('\0')) return false;
  const newText = fillNames(oldText, names);
  if (newText === oldText) return false;
  writeFileSync(fullPath, newText);
  return true;
}

/**
 * Fills in the names in every file that git doesn't ignore, except the setup, makes the files fit the host of the project, and moves the license
 * of the baseline.
 * It returns the paths of the files whose text changed.
 */
export function fillFolder(folder: string, names: ProjectNames): string[] {
  fitFilesToHost(folder, names.host ?? 'github');
  moveLicense(folder);
  const filePaths = new Set(listGitPaths(folder, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'));
  return [...filePaths]
    .filter(filePath => !SETUP_FOLDERS.some(setupFolder => filePath.startsWith(setupFolder)))
    .filter(filePath => existsSync(join(folder, filePath)) && fillFile(join(folder, filePath), names));
}
