import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');

function readRules(): string {
  return fs.readFileSync(rulesPath, 'utf8');
}

test('Firestore rules enforce rules_version 2 and default-deny safety net', () => {
  const rules = readRules();
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Firestore rules cover every domain collection with validation helpers', () => {
  const rules = readRules();
  const requiredMatches = [
    'match /users/{uid}',
    'match /publicPeers/{uid}',
    'match /practiceRooms/{roomId}',
    'match /messages/{messageId}',
    'match /communityPosts/{postId}',
    'match /corrections/{correctionId}',
  ];
  for (const m of requiredMatches) {
    assert.ok(rules.includes(m), `Missing rule block: ${m}`);
  }

  const requiredValidators = [
    'function isValidId(',
    'function isValidUserProfile(',
    'function isValidPublicPeer(',
    'function isValidPracticeRoom(',
    'function isValidPracticeMessage(',
    'function isValidCommunityPost(',
    'function isValidCommunityCorrection(',
  ];
  for (const v of requiredValidators) {
    assert.ok(rules.includes(v), `Missing validator: ${v}`);
  }
});

test('Firestore rules enforce temporal integrity, parent membership gate, and scoped list queries', () => {
  const rules = readRules();
  assert.ok(rules.includes('request.time'), 'Must validate server timestamps');
  assert.ok(rules.includes('affectedKeys().hasOnly('), 'Must restrict mutable fields via affectedKeys().hasOnly()');
  assert.ok(
    rules.includes('get(/databases/$(database)/documents/practiceRooms/$(roomId))'),
    'Must enforce parent room membership gate on messages'
  );
  assert.ok(
    !/allow\s+list\s*:\s*if\s+isSignedIn\(\)\s*;/.test(rules),
    'Blanket allow list: if isSignedIn() is forbidden'
  );
});
