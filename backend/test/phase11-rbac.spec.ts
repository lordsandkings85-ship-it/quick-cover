import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard, RolesGuard, ROLES_KEY, PERMISSIONS_KEY, type AuthPrincipal } from '../src/common/auth.guards';
import {
  assertTransition,
  PAYMENT_TRANSITIONS,
  POLICY_TRANSITIONS,
  PROPOSAL_TRANSITIONS,
} from '../src/common/state-machines';

function makeContext(opts: { header?: string; user?: AuthPrincipal }): ExecutionContext {
  const req: Record<string, unknown> = {
    headers: opts.header ? { authorization: opts.header } : {},
    user: opts.user,
  };
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

function makeReflector(roles?: string[], perms?: string[]): Reflector {
  return {
    getAllAndOverride: (key: string) => {
      if (key === ROLES_KEY) return roles;
      if (key === PERMISSIONS_KEY) return perms;
      return undefined;
    },
  } as unknown as Reflector;
}

describe('Phase 11 — Backend RBAC, Authentication & Workflow Integrity', () => {
  const origSecret = process.env.JWT_ACCESS_SECRET;
  const secret = 'test-access-secret-for-unit-tests-only-123456';

  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = secret;
  });

  afterAll(() => {
    process.env.JWT_ACCESS_SECRET = origSecret;
  });

  it('rejects unauthenticated or malformed Bearer tokens in JwtAuthGuard', () => {
    const guard = new JwtAuthGuard(new JwtService());
    expect(() => guard.canActivate(makeContext({}))).toThrow(UnauthorizedException);
    expect(() => guard.canActivate(makeContext({ header: 'Basic abc' }))).toThrow(UnauthorizedException);
    expect(() => guard.canActivate(makeContext({ header: 'Bearer invalid.jwt.token' }))).toThrow(UnauthorizedException);
  });

  it('accepts valid signed JWT and attaches principal', () => {
    const jwt = new JwtService();
    const token = jwt.sign(
      { sub: 'u-1', userType: 'ADMIN', roles: ['ADMIN'], permissions: ['settings:write'], sessionId: 's-1' },
      { secret, expiresIn: '5m' },
    );
    const ctx = makeContext({ header: `Bearer ${token}` });
    const guard = new JwtAuthGuard(jwt);
    expect(guard.canActivate(ctx)).toBe(true);
    expect(ctx.switchToHttp().getRequest().user.sub).toBe('u-1');
  });

  it('blocks CUSTOMER and AGENT from Admin/Employee endpoints', () => {
    const adminRoles = ['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'OPERATIONS_MANAGER', 'INSURANCE_MANAGER', 'CLAIMS_MANAGER', 'FINANCE_MANAGER', 'SUPPORT_MANAGER', 'AUDITOR'];
    const guard = new RolesGuard(makeReflector(adminRoles));

    const customer: AuthPrincipal = { sub: 'c-1', userType: 'CUSTOMER', roles: ['CUSTOMER'], permissions: [], sessionId: 's-c' };
    const agent: AuthPrincipal = { sub: 'a-1', userType: 'AGENT', roles: ['AGENT'], permissions: ['quotes:create'], sessionId: 's-a' };

    expect(() => guard.canActivate(makeContext({ user: customer }))).toThrow(ForbiddenException);
    expect(() => guard.canActivate(makeContext({ user: agent }))).toThrow(ForbiddenException);
  });

  it('allows authorized roles and denies missing granular permissions (e.g. AUDITOR write)', () => {
    const auditor: AuthPrincipal = { sub: 'aud-1', userType: 'EMPLOYEE', roles: ['AUDITOR'], permissions: ['reports:export'], sessionId: 's-aud' };
    const readGuard = new RolesGuard(makeReflector(['ADMIN', 'AUDITOR'], ['reports:export']));
    const writeGuard = new RolesGuard(makeReflector(['ADMIN', 'AUDITOR'], ['settings:write']));

    expect(readGuard.canActivate(makeContext({ user: auditor }))).toBe(true);
    expect(() => writeGuard.canActivate(makeContext({ user: auditor }))).toThrow(ForbiddenException);
  });

  it('enforces Finance-only role isolation and rejects Claims Manager from payments mutation', () => {
    const financeGuard = new RolesGuard(makeReflector(['FINANCE_MANAGER'], ['payments:refund']));
    const claimsMgr: AuthPrincipal = { sub: 'cm-1', userType: 'EMPLOYEE', roles: ['CLAIMS_MANAGER'], permissions: ['claims:approve'], sessionId: 's-cm' };
    const financeMgr: AuthPrincipal = { sub: 'fm-1', userType: 'EMPLOYEE', roles: ['FINANCE_MANAGER'], permissions: ['payments:refund'], sessionId: 's-fm' };

    expect(() => financeGuard.canActivate(makeContext({ user: claimsMgr }))).toThrow(ForbiddenException);
    expect(financeGuard.canActivate(makeContext({ user: financeMgr }))).toBe(true);
  });

  it('blocks illegal workflow transitions (no premature issuance or uncaptured refund)', () => {
    expect(() => assertTransition('proposal', PROPOSAL_TRANSITIONS, 'DRAFT', 'PAYMENT_COMPLETED')).toThrow();
    expect(() => assertTransition('policy', POLICY_TRANSITIONS, 'EXPIRED', 'ACTIVE')).toThrow();
    expect(() => assertTransition('payment', PAYMENT_TRANSITIONS, 'CREATED', 'REFUNDED')).toThrow();
    expect(() => assertTransition('payment', PAYMENT_TRANSITIONS, 'FAILED', 'CAPTURED')).toThrow();
    expect(() => assertTransition('policy', POLICY_TRANSITIONS, 'PENDING_ISSUANCE', 'ISSUED')).not.toThrow();
  });
});
