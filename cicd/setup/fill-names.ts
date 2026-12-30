/**
 * Fills in the names of a new project in all files of the repo, and remembers the version of the baseline. It works before the packages are
 * installed.
 *
 *     node cicd/setup/fill-names.ts --code SHOP --name "Web shop" --repository my-account/web-shop --host github
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { fillFolder } from './fill-folder.ts';
import { runGit } from './git.ts';
import { HOSTS } from './host.ts';
import { findMistakes, type ProjectNames } from './names.ts';
import { findBaselineCommit, RECORD_FILE, writeRecord } from './record.ts';

const MAIN_FOLDER = join(import.meta.dirname, '../..');
const BASELINE = 'https://github.com/RobinRietdijk/baseline';

/** Returns the names given on the command line. A name that is left out is empty. It stops when the host isn't one of the two. */
function readNames(): ProjectNames {
  const { values } = parseArgs({
    options: { code: { type: 'string' }, name: { type: 'string' }, repository: { type: 'string' }, host: { type: 'string' } },
  });
  const host = HOSTS.find(knownHost => knownHost === values.host);
  if (!host) throw new Error(`--host must be ${HOSTS.join(' or ')}`);
  return { specCode: values.code ?? '', projectName: values.name ?? '', repository: values.repository ?? '', host };
}

const names = readNames();
const mistakes = findMistakes(names);
for (const mistake of mistakes) console.log(mistake);
if (mistakes.length > 0) process.exit(1);

const changedFiles = fillFolder(MAIN_FOLDER, names);
for (const filePath of changedFiles) console.log(filePath);
console.log(changedFiles.length > 0 ? `${changedFiles.length} files changed` : 'Nothing to fill in: the names are already there.');

const baselineFolder = mkdtempSync(join(tmpdir(), 'baseline-'));
runGit(MAIN_FOLDER, 'clone', '--quiet', BASELINE, baselineFolder);
const { commit, isGuess } = findBaselineCommit(MAIN_FOLDER, baselineFolder);
rmSync(baselineFolder, { recursive: true, force: true });
writeRecord(MAIN_FOLDER, { commit, names });
console.log(`${RECORD_FILE} says that this project was made from version ${commit} of the baseline`);
if (isGuess) {
  console.log('WARNING: no version has exactly the files of this project, so this one was chosen by its date. Check it before relying on updates.');
}
