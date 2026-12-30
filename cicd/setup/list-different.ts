/**
 * Shows again which files of the project in the current folder are different from the baseline, to continue after an interruption. It changes
 * nothing in the project. Start it from a new copy of the baseline, in the main folder of the project:
 *
 *     node <copy of the baseline>/cicd/setup/list-different.ts
 */
import { join } from 'node:path';
import { findDifferent } from './add.ts';
import { printFiles } from './print-files.ts';

const { different, baselineVersions } = findDifferent(process.cwd(), join(import.meta.dirname, '../..'));
printFiles(`Different from the versions of the baseline in ${baselineVersions}:`, different);
