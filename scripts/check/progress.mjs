#!/usr/bin/env node
/**
 * Validates src/content/progress.json (written by scripts/fetch-progress.mjs) against
 * src/content/_schemas/progress.schema.json, and checks what the Ongoing page relies on: counts
 * that agree with each other (an open issue cannot outnumber all open issues).
 * A null progress (never fetched) is valid: the page then leaves the progress cards out.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const read = (p) => JSON.parse(readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8'));
const schema = read('../../src/content/_schemas/progress.schema.json');
const data = read('../../src/content/progress.json');

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const problems = [];
if (!validate(data)) {
  for (const e of validate.errors) problems.push(`${e.instancePath || '(root)'} ${e.message}`);
} else if (data.progress) {
  const { issues } = data.progress;
  if (issues.enhancements > issues.open) problems.push('more open enhancements than open issues');
  if (issues.bugs > issues.open) problems.push('more open bugs than open issues');
  if (issues.open + issues.closed === 0) problems.push('no issues at all: the issue cards would read 0');
}

if (problems.length) {
  console.error(`[progress] progress.json is not usable:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(data.progress ? '[progress] progress valid' : '[progress] no progress fetched yet (cards hidden)');
