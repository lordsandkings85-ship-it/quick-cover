export type TaskStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_INFORMATION'
  | 'UNDER_REVIEW'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'OVERDUE';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'QUALIFIED'
  | 'FOLLOW_UP_REQUIRED'
  | 'CONVERTED'
  | 'NOT_INTERESTED'
  | 'INVALID';

export type AgentVerificationStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'SUSPENDED';

export interface WorkforceTask {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  assignee: string;
  comments: string[];
}

export interface WorkforceLead {
  id: string;
  fullName: string;
  phone: string;
  product: string;
  estPremium: number;
  status: LeadStatus;
  source: 'AGENT' | 'WEB' | 'REFERRAL';
}

export function isTaskOverdue(task: Pick<WorkforceTask, 'dueDate' | 'status'>, now = new Date()): boolean {
  if (task.status === 'COMPLETED' || task.status === 'CANCELLED') return false;
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < now.getTime();
}

export function calculateCommissionInr(premiumInr: number, ratePct: number): number {
  if (!Number.isFinite(premiumInr) || !Number.isFinite(ratePct) || premiumInr < 0 || ratePct < 0) return 0;
  return Math.round(premiumInr * (ratePct / 100) * 100) / 100;
}

export function canAgentSellRegulatedProducts(status: AgentVerificationStatus): boolean {
  return status === 'VERIFIED';
}
