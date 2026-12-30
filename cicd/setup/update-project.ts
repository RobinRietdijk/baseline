/**
 * Brings the newest baseline into the project in the current folder. Start it from a new copy of the baseline, in the main folder of the project:
 *
 *     node <copy of the baseline>/cicd/setup/update-project.ts
 */
import { join } from 'node:path';
import { printFiles } from './print-files.ts';
import { updateProject } from './update.ts';

const { hasNews, skipped, conflicts, oldPnpmFiles } = updateProject(process.cwd(), join(import.meta.dirname, '../..'));
console.log(hasNews ? "The changes are in the files, but not committed yet. 'git diff --cached' shows them." : 'The project already has the newest baseline.');
printFiles('Left out, because the project does not have these files any more:', skipped);
printFiles('Changed by both the project and the baseline. Choose what stays:', conflicts);
printFiles(
  'The baseline moved these files to cicd/. Delete them here, unless the project added anything of its own, also when that is only a script or a\n'
  + "setting. Then only remove 'cicd', 'documents/spec/build' and the scripts of the baseline from them, and run 'pnpm install':",
  oldPnpmFiles,
);
