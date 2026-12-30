/**
 * Brings the newest baseline into the project in the current folder. Start it from a new copy of the baseline, in the main folder of the project:
 *
 *     node <copy of the baseline>/cicd/setup/update-project.ts
 */
import { join } from 'node:path';
import { printFiles } from './print-files.ts';
import { updateProject } from './update.ts';

const { hasNews, skipped, conflicts, lostPnpmFiles } = updateProject(process.cwd(), join(import.meta.dirname, '../..'));
console.log(hasNews ? "The changes are in the files, but not committed yet. 'git diff --cached' shows them." : 'The project already has the newest baseline.');
printFiles('Left out, because the project does not have these files any more:', skipped);
printFiles('Changed by both the project and the baseline. Choose what stays:', conflicts);
if (lostPnpmFiles) {
  // The project still has the older skill, without these steps.
  console.log('The files of pnpm moved from the main folder to cicd/. If the project also uses them for itself, bring them back, as step 4 says in');
  console.log(join(import.meta.dirname, '../../.claude/skills/update-from-baseline/SKILL.md'));
}
