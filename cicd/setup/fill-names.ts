/**
 * Fills in the names of a new project in all files of the repo, and remembers the version of the baseline. It works before the packages are
 * installed.
 *
 *     node cicd/setup/fill-names.ts --code SHOP --name "Web shop" --repository my-account/web-shop --host github
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fillFolder } from './fill-folder.ts';
import { runGit, withFilesOf } from './git.ts';
import { readLicense } from './license.ts';
import { readNames } from './read-names.ts';
import { findBaselineCommit, RECORD_FILE, writeRecord } from './record.ts';

const MAIN_FOLDER = join(import.meta.dirname, '../..');
const BASELINE = 'https://github.com/RobinRietdijk/baseline';

const names = readNames();
const baselineFolder = mkdtempSync(join(tmpdir(), 'baseline-'));
runGit(MAIN_FOLDER, 'clone', '--quiet', BASELINE, baselineFolder);
const { commit, isGuess } = findBaselineCommit(MAIN_FOLDER, baselineFolder);
const baselineLicense = withFilesOf(baselineFolder, commit, readLicense);
rmSync(baselineFolder, { recursive: true, force: true });

const changedFiles = fillFolder(MAIN_FOLDER, names, baselineLicense);
for (const filePath of changedFiles) console.log(filePath);
console.log(changedFiles.length > 0 ? `${changedFiles.length} files changed` : 'Nothing to fill in: the names are already there.');

writeRecord(MAIN_FOLDER, { commit, names });
console.log(`${RECORD_FILE} says that this project was made from version ${commit} of the baseline`);
if (isGuess) {
  console.log('WARNING: no version has exactly the files of this project, so this one was chosen by its date. Check it before relying on updates.');
}
