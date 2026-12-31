import { Drawer, StatusBadge } from '../../components/ui';
import { InspectorRecord } from './AdminDataHelpers';

interface AdminRecordDrawerProps {
  record: InspectorRecord | null;
  onClose: () => void;
}

/**
 * Slide-in record inspection panel implementing the UI/UX Pro Max App Shell
 * "Detail Panel" pattern without leaving the active Admin data table.
 */
export function AdminRecordDrawer({ record, onClose }: AdminRecordDrawerProps) {
  return (
    <Drawer
      open={Boolean(record)}
      onClose={onClose}
      title={record?.title || 'Record Inspector'}
      side="right"
      className="sm:w-[min(28rem,92vw)]"
    >
      {record && (
        <div className="space-y-5 text-xs">
          <div className="rounded-2xl border border-border bg-surface-secondary/75 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {record.source && (
                <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                  Source: {record.source}
                </span>
              )}
              {record.status && <StatusBadge status={record.status} />}
            </div>
            {record.subtitle && (
              <p className="mt-2 font-mono text-[11px] text-body break-all">{record.subtitle}</p>
            )}
          </div>

          <dl className="divide-y divide-border/75 rounded-2xl border border-border bg-surface">
            {record.fields.map((field) => (
              <div key={field.label} className="grid grid-cols-[120px_1fr] gap-3 px-4 py-3">
                <dt className="font-bold text-muted">{field.label}</dt>
                <dd className="qc-slashed-zero text-right font-semibold text-heading break-words">
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>

          {record.raw && (
            <details className="rounded-2xl border border-border bg-surface-secondary/50 p-3.5">
              <summary className="cursor-pointer font-bold text-heading select-none">
                Inspect structured record payload
              </summary>
              <pre className="mt-3 max-h-64 overflow-auto rounded-xl bg-[#041910] p-3 font-mono text-[11px] leading-relaxed text-[#c6d6cd]">
                {JSON.stringify(record.raw, null, 2)}
              </pre>
            </details>
          )}
        </div>
      )}
    </Drawer>
  );
}
