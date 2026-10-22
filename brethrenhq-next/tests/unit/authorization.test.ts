import { describe, it, expect } from 'vitest';

interface SessionUser {
  id: string;
  role: 'member' | 'admin';
}

function evaluateOwnerAccess(user: SessionUser | null, resourceOwnerId: string): boolean {
  if (!user) return false;
  return user.id === resourceOwnerId || user.role === 'admin';
}

function evaluateAdminAccess(user: SessionUser | null): boolean {
  if (!user) return false;
  return user.role === 'admin';
}

describe('Authorization Core Logic Suite', () => {
  const ownerUser: SessionUser = { id: 'owner-1', role: 'member' };
  const strangerUser: SessionUser = { id: 'stranger-2', role: 'member' };
  const adminUser: SessionUser = { id: 'admin-3', role: 'admin' };

  describe('Resource Ownership & Modification Gate', () => {
    it('Permits the true resource owner to edit or delete', () => {
      expect(evaluateOwnerAccess(ownerUser, 'owner-1')).toBe(true);
    });

    it('Permits an administrator to edit or delete any resource', () => {
      expect(evaluateOwnerAccess(adminUser, 'owner-1')).toBe(true);
    });

    it('Denies a non-owner member from modifying another member\'s resource', () => {
      expect(evaluateOwnerAccess(strangerUser, 'owner-1')).toBe(false);
    });

    it('Denies unauthenticated access to modify resources', () => {
      expect(evaluateOwnerAccess(null, 'owner-1')).toBe(false);
    });
  });

  describe('Administrative Role Gate', () => {
    it('Grants admin access to users with role admin', () => {
      expect(evaluateAdminAccess(adminUser)).toBe(true);
    });

    it('Denies admin access to regular members', () => {
      expect(evaluateAdminAccess(ownerUser)).toBe(false);
      expect(evaluateAdminAccess(strangerUser)).toBe(false);
    });

    it('Denies admin access to unauthenticated requests', () => {
      expect(evaluateAdminAccess(null)).toBe(false);
    });
  });
});
