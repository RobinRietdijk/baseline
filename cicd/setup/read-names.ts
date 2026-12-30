/** Reads the names of a project from the command line. */
import { parseArgs } from 'node:util';
import { HOSTS } from './host.ts';
import { findMistakes, type ProjectNames } from './names.ts';

/**
 * Returns the names that were given as `--code SHOP --name "Web shop" --repository my-account/web-shop --host github`.
 * When one of them can't be used, it says why and stops the program.
 */
export function readNames(): ProjectNames {
  const { values } = parseArgs({
    options: { code: { type: 'string' }, name: { type: 'string' }, repository: { type: 'string' }, host: { type: 'string' } },
  });
  const host = HOSTS.find(knownHost => knownHost === values.host);
  if (!host) throw new Error(`--host must be ${HOSTS.join(' or ')}`);
  const names = { specCode: values.code ?? '', projectName: values.name ?? '', repository: values.repository ?? '', host };
  const mistakes = findMistakes(names);
  for (const mistake of mistakes) console.log(mistake);
  if (mistakes.length > 0) process.exit(1);
  return names;
}
