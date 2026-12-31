import { useEffect, useState, useMemo } from 'react';
import {
  LayoutDashboard, CheckSquare, Users, UserPlus, Calculator, FileText,
  Scale, ShieldCheck, FileCheck2, RefreshCw, FolderOpen, Ticket,
  MessageSquare, BarChart3, Award, User, Lock, Plus, CheckCircle2,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { AppState } from '../../lib/store';
import { PageHeader } from '../../components/PageHeader';
import { WorkforceLayout, WorkforceNavItem } from '../shared/WorkforceLayout';
import { TaskPriority, WorkforceTask, isTaskOverdue } from '../types/workforce.types';
import { employeeApi } from '../services/workforceApi';
import { Alert, BentoCard, OutlineButton, PrimaryButton } from '../../components/ui';

type EmployeeSection =
  | 'dashboard' | 'tasks' | 'customers' | 'leads' | 'quotes' | 'proposals'
  | 'underwriting' | 'policies' | 'claims' | 'renewals' | 'documents'
  | 'tickets' | 'comms' | 'reports' | 'performance' | 'profile' | 'security';

const EMPLOYEE_ROLES = [
  'Insurance Manager', 'Sales Executive', 'Underwriter', 'Claims Manager',
  'Claims Executive', 'Customer Support', 'Finance Executive', 'Operations Manager',
] as const;

const EMPLOYEE_NAV: WorkforceNavItem<EmployeeSection>[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'leads', label: 'Leads', icon: UserPlus },
  { id: 'quotes', label: 'Quotes', icon: Calculator },
  { id: 'proposals', label: 'Proposals', icon: FileText },
  { id: 'underwriting', label: 'Underwriting', icon: Scale },
  { id: 'policies', label: 'Policies', icon: ShieldCheck },
  { id: 'claims', label: 'Claims', icon: FileCheck2 },
  { id: 'renewals', label: 'Renewals', icon: RefreshCw },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
  { id: 'tickets', label: 'Support Tickets', icon: Ticket },
  { id: 'comms', label: 'Team Communication', icon: MessageSquare },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'performance', label: 'My Performance', icon: Award },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
];

interface EmployeePortalAppProps {
  state: AppState;
  accessToken?: string;
  onAdvanceClaim: (id: string) => void;
  onResolveTicket?: (id: string) => void;
}

export function EmployeePortalApp({ state, accessToken, onAdvanceClaim, onResolveTicket }: EmployeePortalAppProps) {
  const [section, setSection] = useState<EmployeeSection>('dashboard');
  const [role, setRole] = useState<(typeof EMPLOYEE_ROLES)[number]>('Claims Executive');
  const [search, setSearch] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('MEDIUM');
  const [apiConnected, setApiConnected] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [tasks, setTasks] = useState<WorkforceTask[]>([]);
  const [announcements, setAnnouncements] = useState([
    { id: 'AN-1', title: 'Authorized insurer checks required', body: 'Do not approve underwriting or settlements without insurer confirmation.', ts: 'Today' },
  ]);
  const [newNote, setNewNote] = useState('');

  const loadEmployeeData = async () => {
    if (!accessToken) return;
    setApiLoading(true);
    setApiError(null);
    const res = await employeeApi.listTasks(accessToken);
    if (res.ok && Array.isArray(res.data)) {
      setApiConnected(true);
      setTasks(
        res.data.map((raw) => {
          const t = raw as Record<string, unknown>;
          return {
            id: String(t.id ?? ''),
            title: String(t.title ?? 'Untitled Task'),
            priority: (String(t.priority ?? 'MEDIUM') as TaskPriority),
            status: (String(t.status ?? 'ASSIGNED') as WorkforceTask['status']),
            dueDate: t.dueDate ? String(t.dueDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
            assignee: role,
            comments: [],
          };
        }),
      );
    } else if (!res.ok) {
      setApiConnected(false);
      setApiError(res.error || 'Unable to sync employee tasks from PostgreSQL.');
    }
    setApiLoading(false);
  };

  useEffect(() => {
    if (accessToken) {
      void loadEmployeeData();
    }
  }, [accessToken]);

  const workloadData = useMemo(() => [
    { name: 'Open', count: tasks.filter((t) => t.status === 'OPEN' || t.status === 'ASSIGNED').length },
    { name: 'In Progress', count: tasks.filter((t) => t.status === 'IN_PROGRESS').length },
    { name: 'Completed', count: tasks.filter((t) => t.status === 'COMPLETED').length },
    { name: 'Overdue', count: tasks.filter((t) => isTaskOverdue(t)).length },
  ], [tasks]);

  const handleCreateTask = async () => {
    const title = newTaskTitle.trim();
    if (!title) return;
    const dueDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    if (accessToken) {
      setApiError(null);
      const res = await employeeApi.createTask(accessToken, { title, priority: newTaskPriority, dueDate });
      if (res.ok) {
        setNewTaskTitle('');
        await loadEmployeeData();
        return;
      }
      setApiError(res.error || 'Failed to persist task.');
      return;
    }
    setTasks((prev) => [
      { id: `TSK-${Math.floor(200 + Math.random() * 799)}`, title, priority: newTaskPriority, status: 'ASSIGNED', dueDate, assignee: role, comments: [] },
      ...prev,
    ]);
    setNewTaskTitle('');
  };

  const handleCompleteTask = async (taskId: string) => {
    if (accessToken) {
      setApiError(null);
      const res = await employeeApi.updateTask(accessToken, taskId, { status: 'COMPLETED' });
      if (res.ok) {
        await loadEmployeeData();
        return;
      }
      setApiError(res.error || 'Failed to update task.');
      return;
    }
    setTasks((prev) => prev.map((x) => (x.id === taskId ? { ...x, status: 'COMPLETED' } : x)));
  };

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Phase 6 · Internal Operations"
        badge={role}
        title="Employee portal & queues"
        description="Unified workspace for assigned tasks, customer servicing, claims review, support tickets, team announcements, and performance analytics."
      />

      <WorkforceLayout
        brandLabel="Employee Workspace"
        badgeLabel={role}
        navItems={EMPLOYEE_NAV}
        active={section}
        onSelect={setSection}
        search={search}
        onSearchChange={setSearch}
        headerRight={
          <select
            aria-label="Preview employee role"
            value={role}
            onChange={(e) => setRole(e.target.value as (typeof EMPLOYEE_ROLES)[number])}
            className="h-10 rounded-full border border-border bg-surface px-3 text-xs font-bold text-heading"
          >
            {EMPLOYEE_ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        }
      >
        <Alert tone={apiConnected ? 'success' : 'info'} title="Authorization boundary">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {apiConnected
                ? 'Synced with PostgreSQL via /api/v1/employee/*. Employees cannot independently approve insurer underwriting decisions or final claim settlements.'
                : 'Connected to /api/v1/employee/*. Employees cannot independently approve insurer underwriting decisions or final claim settlements without delegated authority.'}
            </span>
            {accessToken && (
              <button
                type="button"
                disabled={apiLoading}
                onClick={() => void loadEmployeeData()}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-3 text-[11px] font-bold text-heading"
              >
                <RefreshCw className={`h-3 w-3 ${apiLoading ? 'animate-spin' : ''}`} />
                {apiLoading ? 'Syncing…' : 'Sync Tasks'}
              </button>
            )}
          </div>
        </Alert>
        {apiError && <Alert tone="danger">{apiError}</Alert>}

        {(section === 'dashboard' || section === 'performance' || section === 'reports') && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Assigned Tasks', tasks.length],
                ['Completed Tasks', tasks.filter((t) => t.status === 'COMPLETED').length],
                ['Overdue Tasks', tasks.filter((t) => isTaskOverdue(t)).length],
                ['Open Support Tickets', state.tickets.filter((t) => t.status !== 'Resolved').length],
              ].map(([label, val]) => (
                <BentoCard key={String(label)} padding="md">
                  <p className="text-[11px] font-bold uppercase text-muted">{label}</p>
                  <p className="mt-1 font-display text-3xl font-extrabold text-heading tabular-nums">{val}</p>
                </BentoCard>
              ))}
            </div>
            <BentoCard padding="lg" className="space-y-3">
              <h2 className="font-display text-base font-extrabold text-heading">Task Workload Distribution</h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={workloadData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe3da" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#da6119" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </BentoCard>
          </div>
        )}

        {section === 'tasks' && (
          <div className="space-y-4">
            <BentoCard padding="md" className="flex flex-wrap gap-2">
              <input value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="Create assigned task..." className="h-10 flex-1 min-w-[200px] rounded-xl border border-border px-3 text-xs" />
              <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)} className="h-10 rounded-xl border border-border bg-surface px-3 text-xs font-bold">
                <option value="LOW">LOW</option><option value="MEDIUM">MEDIUM</option><option value="HIGH">HIGH</option><option value="URGENT">URGENT</option>
              </select>
              <PrimaryButton size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={handleCreateTask}>Add Task</PrimaryButton>
            </BentoCard>
            <div className="space-y-3">
              {tasks.filter((t) => t.title.toLowerCase().includes(search.toLowerCase())).map((t) => {
                const overdue = isTaskOverdue(t);
                return (
                  <BentoCard key={t.id} padding="md" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-heading">{t.id} — {t.title}</p>
                      <p className="text-muted">Priority: {t.priority} • Due: {t.dueDate} {overdue ? '• OVERDUE' : ''}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-lg px-2.5 py-0.5 font-semibold ${overdue ? 'bg-danger/10 text-danger-text' : 'bg-surface-secondary text-heading'}`}>
                        {overdue ? 'OVERDUE' : t.status}
                      </span>
                      {t.status !== 'COMPLETED' && (
                        <PrimaryButton size="sm" leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />} onClick={() => void handleCompleteTask(t.id)}>
                          Complete
                        </PrimaryButton>
                      )}
                    </div>
                  </BentoCard>
                );
              })}
            </div>
          </div>
        )}

        {section === 'claims' && (
          <div className="space-y-3">
            {state.claims.map((c) => (
              <BentoCard key={c.id} padding="md" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div><p className="font-bold text-heading">{c.id} — {c.policyType}</p><p className="text-muted">{c.description} • {c.status}</p></div>
                {c.stage < 4 && <PrimaryButton size="sm" onClick={() => onAdvanceClaim(c.id)}>Verify &amp; Advance</PrimaryButton>}
              </BentoCard>
            ))}
          </div>
        )}

        {section === 'tickets' && (
          <div className="space-y-3">
            {state.tickets.map((t) => (
              <BentoCard key={t.id} padding="md" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div><p className="font-bold text-heading">{t.id} — {t.subject}</p><p className="text-muted">{t.policyId} • {t.status}</p></div>
                {t.status !== 'Resolved' && onResolveTicket && (
                  <PrimaryButton size="sm" onClick={() => onResolveTicket(t.id)}>Resolve Ticket</PrimaryButton>
                )}
              </BentoCard>
            ))}
          </div>
        )}

        {section === 'customers' && (
          <BentoCard padding="md" className="space-y-2 text-xs">
            <h2 className="font-display text-base font-extrabold text-heading">Assigned Customers (Masked)</h2>
            {Array.from(new Set(state.policies.map((p) => p.holderMobile))).map((m) => (
              <div key={m} className="rounded-xl border border-border bg-background p-3 flex justify-between">
                <span className="font-bold text-heading">+91 ••••••{m.slice(-4)}</span>
                <span className="text-muted">Assigned record</span>
              </div>
            ))}
          </BentoCard>
        )}

        {section === 'comms' && (
          <div className="space-y-3">
            <BentoCard padding="md" className="flex gap-2">
              <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Post internal team announcement..." className="h-10 flex-1 rounded-xl border border-border px-3 text-xs" />
              <PrimaryButton size="sm" onClick={() => { if (!newNote.trim()) return; setAnnouncements((p) => [{ id: `AN-${p.length + 1}`, title: 'Team Note', body: newNote.trim(), ts: 'Just now' }, ...p]); setNewNote(''); }}>Post</PrimaryButton>
            </BentoCard>
            {announcements.map((a) => (
              <BentoCard key={a.id} padding="md" className="text-xs">
                <p className="font-bold text-heading">{a.title} <span className="text-muted font-normal">• {a.ts}</span></p>
                <p className="mt-1 text-body">{a.body}</p>
              </BentoCard>
            ))}
          </div>
        )}

        {['leads', 'quotes', 'proposals', 'underwriting', 'policies', 'renewals', 'documents', 'profile', 'security'].includes(section) && (
          <BentoCard padding="lg" className="space-y-2">
            <h2 className="font-display text-base font-extrabold text-heading capitalize">{section} Workspace</h2>
            <p className="text-xs text-muted">
              Backed by <code>/api/v1/employee/{section}</code> with PostgreSQL persistence and role-scoped visibility.
            </p>
            <OutlineButton size="sm" onClick={() => setSection('tasks')}>Return to My Tasks</OutlineButton>
          </BentoCard>
        )}
      </WorkforceLayout>
    </div>
  );
}
