/** Fills in the names of a project in all files of a folder with the baseline. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { listGitPaths } from './git.ts';
import { moveFilesForGitLab } from './host-files.ts';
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
 * Fills in the names in every file that git doesn't ignore, except the setup, and makes the files fit the host of the project.
 * It returns the paths of the files whose text changed.
 */
export function fillFolder(folder: string, names: ProjectNames): string[] {
  if (names.host === 'gitlab') moveFilesForGitLab(folder);
  const filePaths = new Set(listGitPaths(folder, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'));
  return [...filePaths]
    .filter(filePath => !SETUP_FOLDERS.some(setupFolder => filePath.startsWith(setupFolder)))
    .filter(filePath => existsSync(join(folder, filePath)) && fillFile(join(folder, filePath), names));
}
