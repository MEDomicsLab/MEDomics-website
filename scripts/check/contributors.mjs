#!/usr/bin/env node
/**
 * Validates src/content/contributors.json (written by scripts/fetch-contributors.mjs) against
 * src/content/_schemas/contributors.schema.json, and checks what the About page relies on:
 * at least one contributor, each login once.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const read = (p) => JSON.parse(readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8'));
const schema = read('../../src/content/_schemas/contributors.schema.json');
const data = read('../../src/content/contributors.json');

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const problems = [];
if (!validate(data)) {
  for (const e of validate.errors) problems.push(`${e.instancePath || '(root)'} ${e.message}`);
} else {
  if (!data.contributors.length) problems.push('no contributors: the About page list would be empty');
  const logins = data.contributors.map((c) => c.login.toLowerCase());
  const twice = logins.filter((l, i) => logins.indexOf(l) !== i);
  if (twice.length) problems.push(`listed more than once: ${[...new Set(twice)].join(', ')}`);
}

if (problems.length) {
  console.error(`[contributors] contributors.json is not usable:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`[contributors] ${data.contributors.length} contributors valid`);
