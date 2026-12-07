import type { UserRole } from '../types';

/**
 * Normalizes role strings returned from Supabase (including legacy aliases like SUPERADMIN)
 * into canonical Lembrei.Art roles.
 */
export function normalizeUserRole(rawRole?: string | null): UserRole {
  const normalized = (rawRole ?? '').trim().toUpperCase();
  if (normalized === 'SUPER USER' || normalized === 'SUPERADMIN' || normalized === 'SUPER_USER') {
    return 'SUPER USER';
  }
  if (normalized === 'ADMIN') {
    return 'ADMIN';
  }
  if (normalized === 'USER') {
    return 'USER';
  }
  return 'CLIENTE';
}

export function isInternalRole(role: UserRole): boolean {
  return role === 'SUPER USER' || role === 'ADMIN' || role === 'USER';
}

export function isAdminRole(role: UserRole): boolean {
  return role === 'SUPER USER' || role === 'ADMIN';
}

export function isSuperUserRole(role: UserRole): boolean {
  return role === 'SUPER USER';
}

