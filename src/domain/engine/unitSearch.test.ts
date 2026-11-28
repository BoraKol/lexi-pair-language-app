import test from 'node:test';
import assert from 'node:assert/strict';
import { getUnitsByLang } from '../../infrastructure/data/curriculum';
import { filterUnitsByQuery, normalizeSearchText } from './unitSearch';

test('normalizeSearchText handles Turkish dotted/dotless I, German accents, and Cyrillic', () => {
  assert.equal(normalizeSearchText('İstanbul Akkusativ Café'), 'istanbul akkusativ cafe');
  assert.equal(normalizeSearchText('Ich heiße'), 'ich heisse');
  assert.equal(normalizeSearchText('Кирилл и Ёлка'), 'кирилл и елка');
});

test('filterUnitsByQuery returns all units when query is empty or whitespace', () => {
  const deUnits = getUnitsByLang('de');
  const results = filterUnitsByQuery(deUnits, '   ', 'en');
  assert.equal(results.length, deUnits.length);
  assert.equal(results[0].matchedIn, null);
  assert.equal(results[0].matchedGrammarTopic, null);
});

test('filterUnitsByQuery filters active target language units by title', () => {
  const deUnits = getUnitsByLang('de');
  const results = filterUnitsByQuery(deUnits, 'cafe', 'en');
  assert.equal(results.length, 1);
  assert.equal(results[0].unit.id, 'de-u2');
  assert.ok(results[0].matchedIn === 'title' || results[0].matchedIn === 'both');
});

test('filterUnitsByQuery filters active target language units by grammar topic and formula', () => {
  const deUnits = getUnitsByLang('de');

  const v2Results = filterUnitsByQuery(deUnits, 'du / Sie', 'en');
  assert.equal(v2Results.length, 1);
  assert.equal(v2Results[0].unit.id, 'de-u1');
  assert.ok(v2Results[0].matchedGrammarTopic);

  const accusativeResults = filterUnitsByQuery(deUnits, 'Akkusativ', 'en');
  assert.equal(accusativeResults.length, 1);
  assert.equal(accusativeResults[0].unit.id, 'de-u2');
  assert.ok(accusativeResults[0].matchedIn === 'grammar' || accusativeResults[0].matchedIn === 'both');
  assert.ok(accusativeResults[0].matchedGrammarTopic);

  const prepResults = filterUnitsByQuery(deUnits, 'um / am', 'tr');
  assert.equal(prepResults.length, 1);
  assert.equal(prepResults[0].unit.id, 'de-u3');
});

test('filterUnitsByQuery respects active target language scope and Cyrillic grammar topics', () => {
  const ruUnits = getUnitsByLang('ru');

  const ruGender = filterUnitsByQuery(ruUnits, 'zero copula', 'en');
  assert.equal(ruGender.length, 1);
  assert.equal(ruGender[0].unit.id, 'ru-u1');
  assert.equal(ruGender[0].matchedIn, 'grammar');

  const ruCyrillic = filterUnitsByQuery(ruUnits, 'Меня зовут', 'tr');
  assert.equal(ruCyrillic.length, 1);
  assert.equal(ruCyrillic[0].unit.id, 'ru-u1');

  // German-only grammar topic should not match Russian units
  const crossLang = filterUnitsByQuery(ruUnits, 'Akkusativ', 'en');
  assert.equal(crossLang.length, 0);
});

test('filterUnitsByQuery returns empty array when nothing matches', () => {
  const enUnits = getUnitsByLang('en');
  const results = filterUnitsByQuery(enUnits, 'Subjunctive Mood', 'en');
  assert.equal(results.length, 0);
});
