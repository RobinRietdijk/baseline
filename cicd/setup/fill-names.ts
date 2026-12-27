/**
 * Fills in the names of a new project in all files of the repo. It works before the packages are installed.
 *
 *     node cicd/setup/fill-names.ts --code SHOP --name "Web shop" --repository my-account/web-shop
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { listFiles } from '../specs/repository.ts';
import { fillNames, findMistakes, type ProjectNames } from './names.ts';

const MAIN_FOLDER = join(import.meta.dirname, '../..');
/** The setup itself, which names the placeholders and is deleted at the end. */
const SETUP_FOLDERS = ['cicd/setup/', '.claude/skills/setup-project/'];

/** Returns the names given on the command line. A name that is left out is empty. */
function readNames(): ProjectNames {
  const { values } = parseArgs({
    options: { code: { type: 'string' }, name: { type: 'string' }, repository: { type: 'string' } },
  });
  return { specCode: values.code ?? '', projectName: values.name ?? '', repository: values.repository ?? '' };
}

/** Fills in the names in one file, and returns whether the file changed. Files that are not text stay the same. */
function fillNamesInFile(filePath: string, names: ProjectNames): boolean {
  const fullPath = join(MAIN_FOLDER, filePath);
  const oldText = readFileSync(fullPath, 'utf8');
  if (oldText.includes('\0')) return false;
  const newText = fillNames(oldText, names);
  if (newText === oldText) return false;
  writeFileSync(fullPath, newText);
  return true;
}

const names = readNames();
const mistakes = findMistakes(names);
for (const mistake of mistakes) console.log(mistake);
if (mistakes.length > 0) process.exit(1);

const projectFiles = listFiles('.').filter(filePath => !SETUP_FOLDERS.some(folder => filePath.startsWith(folder)));
const changedFiles = projectFiles.filter(filePath => fillNamesInFile(filePath, names));
for (const filePath of changedFiles) console.log(filePath);
console.log(changedFiles.length > 0 ? `${changedFiles.length} files changed` : 'Nothing to fill in: the names are already there.');
