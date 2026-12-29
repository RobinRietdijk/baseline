/** Checks the pages with specs and the proof that active specs are met, prints the problems and fails when there are any. */
import { fileExists, findLines, readPages } from './repository.ts';
import { checkLinks, checkProof, checkSpecs, countSpecs, FOLDERS_WITHOUT_PROOF, PROOF_START, SPEC_FOLDER } from './specs.ts';

const pages = readPages(SPEC_FOLDER);
const problems = [
  ...checkSpecs(pages),
  ...checkProof(pages, findLines(PROOF_START, FOLDERS_WITHOUT_PROOF)),
  ...[...pages].flatMap(([pagePath, pageText]) => checkLinks(pagePath, pageText, fileExists)),
];
for (const { pagePath, message } of problems) console.log(`${pagePath}: ${message}`);
console.log(`${pages.size} pages, ${countSpecs(pages)} specs, ${problems.length} problems`);
process.exitCode = problems.length > 0 ? 1 : 0;
