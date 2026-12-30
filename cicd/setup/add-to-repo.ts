/**
 * Adds the baseline to the existing project in the current folder. Start it from a new copy of the baseline, in the main folder of the project:
 *
 *     node <copy of the baseline>/cicd/setup/add-to-repo.ts --code SHOP --name "Web shop" --repository my-account/web-shop --host github
 */
import { join } from 'node:path';
import { addBaseline } from './add.ts';
import { printFiles } from './print-files.ts';
import { readNames } from './read-names.ts';

const { added, ignored, different, baselineVersions } = addBaseline(process.cwd(), join(import.meta.dirname, '../..'), readNames());
printFiles('Added, but not committed yet:', added);
printFiles('Added, but the .gitignore of the project leaves these out of the commit. Change it:', ignored);
printFiles(`Not changed, because the project has its own. Combine them with the versions in ${baselineVersions}:`, different);
