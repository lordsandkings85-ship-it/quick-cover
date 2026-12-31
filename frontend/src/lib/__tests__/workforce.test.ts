import { describe, it, expect } from 'vitest';
import {
  calculateCommissionInr,
  canAgentSellRegulatedProducts,
  isTaskOverdue,
} from '../../workforce/types/workforce.types';

describe('Phase 6 Workforce & Agent domain logic', () => {
  it('flags tasks as overdue only when past due date and not completed/cancelled', () => {
    const now = new Date('2026-12-28T12:00:00Z');
    expect(isTaskOverdue({ dueDate: '2026-12-20', status: 'IN_PROGRESS' }, now)).toBe(true);
    expect(isTaskOverdue({ dueDate: '2026-12-20', status: 'COMPLETED' }, now)).toBe(false);
    expect(isTaskOverdue({ dueDate: '2026-12-20', status: 'CANCELLED' }, now)).toBe(false);
    expect(isTaskOverdue({ dueDate: '2027-01-10', status: 'OPEN' }, now)).toBe(false);
  });

  it('calculates decimal-safe commissions and rejects negative inputs', () => {
    expect(calculateCommissionInr(10000, 12)).toBe(1200);
    expect(calculateCommissionInr(9840, 12.5)).toBe(1230);
    expect(calculateCommissionInr(-500, 12)).toBe(0);
    expect(calculateCommissionInr(500, -1)).toBe(0);
  });

  it('allows regulated sales only when agent verification status is VERIFIED', () => {
    expect(canAgentSellRegulatedProducts('VERIFIED')).toBe(true);
    expect(canAgentSellRegulatedProducts('PENDING')).toBe(false);
    expect(canAgentSellRegulatedProducts('UNDER_REVIEW')).toBe(false);
    expect(canAgentSellRegulatedProducts('REJECTED')).toBe(false);
    expect(canAgentSellRegulatedProducts('EXPIRED')).toBe(false);
    expect(canAgentSellRegulatedProducts('SUSPENDED')).toBe(false);
  });
});
