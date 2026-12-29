/**
 * Brings the newest baseline into the project in the current folder. Start it from a new copy of the baseline, in the main folder of the project:
 *
 *     node <copy of the baseline>/cicd/setup/update-project.ts
 */
import { join } from 'node:path';
import { updateProject } from './update.ts';

/** Prints a title with files below it, unless there are none. */
function printFiles(title: string, filePaths: string[]): void {
  if (filePaths.length > 0) console.log(`${title}\n${filePaths.map(filePath => `  ${filePath}`).join('\n')}`);
}

const { hasNews, skipped, conflicts } = updateProject(process.cwd(), join(import.meta.dirname, '../..'));
console.log(hasNews ? "The changes are in the files, but not committed yet. 'git diff --cached' shows them." : 'The project already has the newest baseline.');
printFiles('Left out, because the project does not have these files any more:', skipped);
printFiles('Changed by both the project and the baseline. Choose what stays:', conflicts);
