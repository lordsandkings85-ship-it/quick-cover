import { useState, useEffect } from 'react';
import { Briefcase, CheckCircle2, FileText, MessageSquare, Ticket } from 'lucide-react';
import { AppState } from '../lib/store';
import { PageHeader } from '../components/PageHeader';

const EMPLOYEE_ROLES = [
  'Insurance Manager',
  'Sales Executive',
  'Underwriter',
  'Claims Manager',
  'Claims Executive',
  'Customer Support',
  'Finance Executive',
  'Operations Manager',
] as const;

interface EmployeePageProps {
  state: AppState;
  onAdvanceClaim: (id: string) => void;
  onResolveTicket?: (id: string) => void;
}

const NOTES_KEY = 'quickcover_employee_notes_v1';

export function EmployeePage({ state, onAdvanceClaim, onResolveTicket }: EmployeePageProps) {
  const [role, setRole] = useState<(typeof EMPLOYEE_ROLES)[number]>('Claims Executive');
  const [noteInput, setNoteInput] = useState('');
  const [notes, setNotes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(NOTES_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore storage errors
    }
    return [
      'Verify RC copy before releasing final cashless approval.',
      'Follow up on expiring Health Infinity Wallet renewal reminder.',
    ];
  });
  const [tasksDone, setTasksDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  const tasks = [
    { id: 't1', label: `Review ${state.claims.length} active claim record(s)` },
    { id: 't2', label: `Follow up on ${state.policies.filter((p) => p.status === 'Expiring Soon').length} expiring renewal(s)` },
    { id: 't3', label: `Resolve ${state.tickets.filter((t) => t.status !== 'Resolved').length} open support ticket(s)` },
  ];

  return (
    <div className="pb-20">
      <PageHeader
        eyebrow="Internal Workspace"
        badge={role}
        title="Employee portal & queues"
        description="Role-aware queues for underwriting, claims verification, renewals, customer support, and persistent internal notes."
      >
        <select
          aria-label="Preview employee role view"
          value={role}
          onChange={(e) => setRole(e.target.value as (typeof EMPLOYEE_ROLES)[number])}
          className="h-11 px-4 rounded-full border border-slate-300 bg-white text-sm font-bold text-slate-900"
        >
          {EMPLOYEE_ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#9a6700]" />
              <h2 className="font-display text-xl font-extrabold text-slate-900">Assigned Claims Verification Queue</h2>
            </div>
            <div className="space-y-3">
              {state.claims.map((c) => (
                <div key={c.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-sm text-slate-900">{c.id} — {c.policyType}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{c.description}</p>
                    <p className="text-[11px] font-bold text-slate-500 mt-1">Status: {c.status}</p>
                  </div>
                  {c.stage < 4 && (
                    <button type="button" onClick={() => onAdvanceClaim(c.id)} className="h-9 px-4 rounded-xl bg-slate-900 text-[#ffbb00] text-xs font-bold cursor-pointer">
                      Verify &amp; Advance
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-[#9a6700]" />
              <h2 className="font-display text-xl font-extrabold text-slate-900">Support Tickets Queue</h2>
            </div>
            <div className="space-y-2.5">
              {state.tickets.map((t) => (
                <div key={t.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{t.id} — {t.subject}</p>
                    <p className="text-slate-600">Policy: {t.policyId} • {t.status}</p>
                  </div>
                  {t.status !== 'Resolved' && onResolveTicket && (
                    <button type="button" onClick={() => onResolveTicket(t.id)} className="h-8 px-3 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">
                      Resolve Ticket
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#9a6700]" />
              <h2 className="font-display text-xl font-extrabold text-slate-900">Internal Team Notes</h2>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteInput.trim()) return;
                setNotes((prev) => [noteInput.trim(), ...prev]);
                setNoteInput('');
              }}
              className="flex gap-2"
            >
              <input value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Add internal note..." className="flex-1 h-11 px-4 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="h-11 px-5 rounded-xl bg-[#ffbb00] text-slate-900 font-bold text-sm cursor-pointer">Post</button>
            </form>
            <ul className="space-y-2 text-xs text-slate-700">
              {notes.map((n, i) => (
                <li key={i} className="rounded-xl bg-slate-50 border border-slate-200 p-3">{n}</li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#9a6700]" />
              <h2 className="font-display text-lg font-extrabold text-slate-900">Role Checklist</h2>
            </div>
            <ul className="space-y-2.5">
              {tasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setTasksDone((p) => ({ ...p, [t.id]: !p[t.id] }))}
                    className={`w-full text-left p-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 cursor-pointer ${
                      tasksDone[t.id] ? 'bg-emerald-50 border-emerald-200 text-emerald-900 line-through' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${tasksDone[t.id] ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>{t.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
