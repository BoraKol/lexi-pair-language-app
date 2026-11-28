import test from 'node:test';
import assert from 'node:assert/strict';
import { computeWordDiff, hasDiffChanges, tokenizeText } from './diffEngine';

test('tokenizeText preserves Turkish, German, and Russian Cyrillic words', () => {
  const trTokens = tokenizeText('Bir kahve alabilir miyim?');
  assert.ok(trTokens.includes('alabilir'));
  assert.ok(trTokens.includes('?'));

  const deTokens = tokenizeText('Ich möchte ein Brötchen, bitte.');
  assert.ok(deTokens.includes('möchte'));
  assert.ok(deTokens.includes('Brötchen'));

  const ruTokens = tokenizeText('Можно мне чашку кофе, пожалуйста?');
  assert.ok(ruTokens.includes('Можно'));
  assert.ok(ruTokens.includes('пожалуйста'));
});

test('computeWordDiff detects German article and case substitution cleanly', () => {
  const diff = computeWordDiff('Ich möchte der Kaffee bitte.', 'Ich möchte einen Kaffee, bitte.');
  const deleted = diff.filter((d) => d.op === 'delete').map((d) => d.text.trim()).filter(Boolean);
  const inserted = diff.filter((d) => d.op === 'insert').map((d) => d.text.trim()).filter(Boolean);

  assert.ok(deleted.includes('der'));
  assert.ok(inserted.includes('einen'));
  assert.equal(hasDiffChanges('Ich möchte der Kaffee bitte.', 'Ich möchte einen Kaffee, bitte.'), true);
});

test('computeWordDiff returns single equal segment for identical strings', () => {
  const diff = computeWordDiff('Merhaba, nasılsınız?', 'Merhaba, nasılsınız?');
  assert.equal(diff.length, 1);
  assert.equal(diff[0].op, 'equal');
  assert.equal(diff[0].text, 'Merhaba, nasılsınız?');
  assert.equal(hasDiffChanges('Merhaba', 'Merhaba'), false);
});

test('computeWordDiff handles Russian Cyrillic corrections', () => {
  const diff = computeWordDiff('Я хочу вода пожалуйста.', 'Я хочу воду, пожалуйста.');
  const deleted = diff.filter((d) => d.op === 'delete').map((d) => d.text);
  const inserted = diff.filter((d) => d.op === 'insert').map((d) => d.text);
  assert.ok(deleted.some((s) => s.includes('вода')));
  assert.ok(inserted.some((s) => s.includes('воду')));
});
