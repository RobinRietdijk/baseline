/** Fills in the names of a project in all files of a folder with the baseline. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { listGitPaths } from './git.ts';
import { fitFilesToHost } from './host-files.ts';
import { placeLicense } from './license.ts';
import { fillNames, type ProjectNames } from './names.ts';

/** The setup itself, which names the placeholders and is deleted at the end. */
export const SETUP_FOLDERS = ['cicd/setup/', '.claude/skills/setup-project/'];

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
 * Fills in the names in every file that git doesn't ignore, except the setup, makes the files fit the host of the project, and puts the
 * license of the baseline in its own place. It returns the paths of the files whose text changed.
 *
 * The license is the one of the version of the baseline that the files come from, or null when that has none. Read it from the baseline and not from a
 * project, because a project can have a license of its own in the same place.
 */
export function fillFolder(folder: string, names: ProjectNames, baselineLicense: string | null): string[] {
  fitFilesToHost(folder, names.host ?? 'github');
  placeLicense(folder, baselineLicense);
  const filePaths = new Set(listGitPaths(folder, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'));
  return [...filePaths]
    .filter(filePath => !SETUP_FOLDERS.some(setupFolder => filePath.startsWith(setupFolder)))
    .filter(filePath => existsSync(join(folder, filePath)) && fillFile(join(folder, filePath), names));
}
