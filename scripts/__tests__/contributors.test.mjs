import { test } from 'node:test';
import assert from 'node:assert/strict';
import { displayName, isPerson, normaliseContributors } from '../lib/contributors.mjs';

const user = (login, contributions = 1, type = 'User') => ({ login, type, contributions });

test('isPerson keeps people and drops bots and apps', () => {
  assert.equal(isPerson(user('MahdiAll99')), true);
  assert.equal(isPerson(user('dependabot[bot]', 4, 'Bot')), false);
  assert.equal(isPerson(user('github-actions[bot]')), false); // a bot even if typed as a user
  assert.equal(isPerson(user('some-app', 1, 'Organization')), false);
});

test('displayName trims, and turns missing or blank names into null', () => {
  assert.equal(displayName('  Cédrik Lampron '), 'Cédrik Lampron');
  assert.equal(displayName(''), null);
  assert.equal(displayName('   '), null);
  assert.equal(displayName(null), null);
  assert.equal(displayName(undefined), null);
});

test('normaliseContributors keeps the API order and attaches the fetched names', () => {
  const out = normaliseContributors([user('a', 50), user('renovate[bot]', 40, 'Bot'), user('b', 3)], { a: 'Alice A.', b: '' });
  assert.deepEqual(out, [
    { login: 'a', name: 'Alice A.', contributions: 50 },
    { login: 'b', name: null, contributions: 3 },
  ]);
});

test('normaliseContributors gives null names when none were fetched', () => {
  assert.deepEqual(normaliseContributors([user('c', 2)]), [{ login: 'c', name: null, contributions: 2 }]);
});
