import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const storageRulesPath = path.resolve(process.cwd(), 'storage.rules');

test('Storage rules enforce rules_version 2 and default-deny safety net', () => {
  const rules = fs.readFileSync(storageRulesPath, 'utf8');
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /service\s+firebase\.storage/);
  assert.match(rules, /match \/\{allPaths=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Storage rules enforce per-user ownership, 5MB size cap, and MIME allowlist', () => {
  const rules = fs.readFileSync(storageRulesPath, 'utf8');
  assert.ok(rules.includes('match /users/{userId}/{allFiles=**}'));
  assert.ok(rules.includes('request.auth.uid == userId'));
  assert.ok(rules.includes('5 * 1024 * 1024'));
  assert.ok(rules.includes('contentType.matches('));
});
