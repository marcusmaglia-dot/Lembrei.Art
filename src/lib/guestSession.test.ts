import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateGuestToken,
  isValidUuid,
  getOrCreateGuestToken,
  getExistingGuestToken,
} from './guestSession.ts';

test('generateGuestToken gera UUID v4 válido', () => {
  const token = generateGuestToken();
  assert.equal(isValidUuid(token), true);
});

test('isValidUuid rejeita valores inválidos', () => {
  assert.equal(isValidUuid(''), false);
  assert.equal(isValidUuid(null), false);
  assert.equal(isValidUuid('abc-123'), false);
});

test('getOrCreateGuestToken funciona mesmo sem document/window (SSR/Node)', () => {
  const token = getOrCreateGuestToken();
  assert.equal(isValidUuid(token), true);
  assert.equal(getExistingGuestToken(), null);
});
