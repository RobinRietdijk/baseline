/** Prints which part of the specs is met by the product. */
import { readPages, type Pages } from './repository.ts';
import { SPEC_FOLDER } from './specs.ts';

/** Returns the percentage of the specs that are active. Dropped specs don't count, because the product doesn't have to meet them. */
export function activePercentage(pages: Pages): number {
  const statuses = [...pages.values()].flatMap(pageText => [...pageText.matchAll(/^\[id=\S+?,status=(\w+),/gm)].map(match => match[1]));
  const activeCount = statuses.filter(status => status === 'active').length;
  const requiredCount = statuses.filter(status => status !== 'droped').length;
  return Math.round((activeCount / requiredCount) * 100);
}

if (import.meta.main) console.log(`${activePercentage(readPages(SPEC_FOLDER))}% of the specs are met`);
