import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextTheme, resolveInitialTheme, THEME_STORAGE_KEY } from './theme';

test('resolveInitialTheme defaults to light and respects stored dark mode', () => {
  assert.equal(THEME_STORAGE_KEY, 'lexipair_theme_v1');
  assert.equal(resolveInitialTheme(null), 'light');
  assert.equal(resolveInitialTheme(undefined), 'light');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme('unknown-value'), 'light');
});

test('getNextTheme toggles cleanly between light and dark', () => {
  assert.equal(getNextTheme('light'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
});
