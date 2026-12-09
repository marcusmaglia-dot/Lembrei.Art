import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeUserRole,
  isInternalRole,
  isAdminRole,
  isSuperUserRole,
} from './accessControl';

test('normalizeUserRole normaliza aliases legados e desconhecidos com segurança', () => {
  assert.equal(normalizeUserRole('SUPER USER'), 'SUPER USER');
  assert.equal(normalizeUserRole('SUPERADMIN'), 'SUPER USER');
  assert.equal(normalizeUserRole('super_user'), 'SUPER USER');
  assert.equal(normalizeUserRole('admin'), 'ADMIN');
  assert.equal(normalizeUserRole('user'), 'USER');
  assert.equal(normalizeUserRole('cliente'), 'CLIENTE');
  assert.equal(normalizeUserRole(null), 'CLIENTE');
  assert.equal(normalizeUserRole(undefined), 'CLIENTE');
  assert.equal(normalizeUserRole('unknown'), 'CLIENTE');
});

test('helpers de RBAC respeitam hierarquia de papéis', () => {
  assert.equal(isSuperUserRole('SUPER USER'), true);
  assert.equal(isSuperUserRole('ADMIN'), false);

  assert.equal(isAdminRole('SUPER USER'), true);
  assert.equal(isAdminRole('ADMIN'), true);
  assert.equal(isAdminRole('USER'), false);
  assert.equal(isAdminRole('CLIENTE'), false);

  assert.equal(isInternalRole('SUPER USER'), true);
  assert.equal(isInternalRole('ADMIN'), true);
  assert.equal(isInternalRole('USER'), true);
  assert.equal(isInternalRole('CLIENTE'), false);
});
