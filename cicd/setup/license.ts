/** Keeps the license of the baseline apart from the license of a project. */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The place of a license in a repo. In a project, it is only for the license that its owner chooses. */
const LICENSE = 'LICENSE';
/** The place of the license of the baseline in a project. */
const LICENSE_IN_PROJECT = 'cicd/LICENSE-baseline';
/** The start of the license of the baseline in a project, so that nobody takes it for the license of the project itself. */
const LICENSE_NOTE = 'This license is only for the parts of this repo that come from the baseline, https://github.com/RobinRietdijk/baseline.\n'
  + 'The fonts in cicd/spec-document/fonts/ have their own. It says nothing about the rest of the repo.\n\n';

/** Returns the text of the license in the main folder of a repo, or null when there is none. */
export function readLicense(folder: string): string | null {
  const licensePath = join(folder, LICENSE);
  return existsSync(licensePath) ? readFileSync(licensePath, 'utf8') : null;
}

/**
 * Puts the license of the baseline in its own place in a project, and removes it from the main folder. A license of the project itself in the main
 * folder stays: that is every text other than the one of the baseline. It does nothing when the license is already in its own place.
 */
export function placeLicense(folder: string, baselineLicense: string | null): void {
  const newPath = join(folder, LICENSE_IN_PROJECT);
  if (baselineLicense === null || existsSync(newPath)) return;
  mkdirSync(dirname(newPath), { recursive: true });
  writeFileSync(newPath, LICENSE_NOTE + baselineLicense);
  if (readLicense(folder) === baselineLicense) rmSync(join(folder, LICENSE));
}
