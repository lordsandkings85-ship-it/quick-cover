import { useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowRight } from 'lucide-react';
import { AdminCharts } from '../../components/AdminCharts';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/ui';
import { PRODUCT_TABS } from '../../data/insuranceData';
import { ClaimItem, PolicyRecord } from '../../lib/store';
import { AdminModuleId, AdminRole } from '../types/admin.types';
import {
  InspectorRecord,
  formatInr,
  formatShortDate,
  matchesSearch,
  readNestedStr,
  readStr,
} from './AdminDataHelpers';
import { PermissionGate } from './PermissionGate';

interface AdminInsuranceOpsViewsProps {
  moduleId: Extract<
    AdminModuleId,
    'analytics' | 'products' | 'insurers' | 'quotes' | 'proposals' | 'underwriting' | 'policies' | 'claims' | 'renewals'
  >;
  activeRole: AdminRole;
  searchQuery: string;
  dbConnected: boolean;
  dark: boolean;
  policies: PolicyRecord[];
  claims: ClaimItem[];
  apiProducts: Record<string, unknown>[];
  apiInsurers: Record<string, unknown>[];
  apiQuotes: Record<string, unknown>[];
  apiProposals: Record<string, unknown>[];
  apiUnderwriting: Record<string, unknown>[];
  apiPolicies: Record<string, unknown>[];
  apiClaims: Record<string, unknown>[];
  onAdvanceClaim: (id: string) => void;
  onRenewPolicy: (id: string) => void;
  onInspectRecord: (record: InspectorRecord) => void;
}

export function AdminInsuranceOpsViews({
  moduleId,
  activeRole,
  searchQuery,
  dbConnected,
  dark,
  policies,
  claims,
  apiProducts,
  apiInsurers,
  apiQuotes,
  apiProposals,
  apiUnderwriting,
  apiPolicies,
  apiClaims,
  onAdvanceClaim,
  onRenewPolicy,
  onInspectRecord,
}: AdminInsuranceOpsViewsProps) {
  const [policyStatusFilter, setPolicyStatusFilter] = useState<'ALL' | 'Active' | 'Expiring Soon'>('ALL');
  const [claimFilter, setClaimFilter] = useState<string>('ALL');

  if (moduleId === 'analytics') {
    const byCategory = policies.reduce<Record<string, { count: number; total: number; expiring: number }>>((acc, p) => {
      const cat = p.category || 'Other';
      if (!acc[cat]) acc[cat] = { count: 0, total: 0, expiring: 0 };
      acc[cat].count += 1;
      acc[cat].total += p.totalPremium || p.basePremium || 0;
      if (p.status === 'Expiring Soon') acc[cat].expiring += 1;
      return acc;
    }, {});

    return (
      <div className="space-y-6">
        <AdminCharts policies={policies} claims={claims} dark={dark} />
        <div className="bento-card overflow-hidden">
          <div className="border-b border-border bg-surface-secondary/75 px-5 py-4">
            <h2 className="font-display text-sm font-extrabold text-heading">Line-of-Business Performance Matrix</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-secondary/50 text-muted">
                <tr>
                  <th className="px-5 py-3 font-bold uppercase tracking-wider text-[10px]">Insurance Line</th>
                  <th className="px-5 py-3 font-bold uppercase tracking-wider text-[10px]">Policies</th>
                  <th className="px-5 py-3 font-bold uppercase tracking-wider text-[10px]">Total Premium</th>
                  <th className="px-5 py-3 font-bold uppercase tracking-wider text-[10px]">Expiring Queue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/75">
                {Object.entries(byCategory).map(([cat, row]) => (
                  <tr key={cat} className="hover:bg-primary-soft/30 dark:hover:bg-[#0c3825]/60">
                    <td className="px-5 py-3 font-bold text-heading">{cat}</td>
                    <td className="qc-slashed-zero px-5 py-3 tabular-nums">{row.count}</td>
                    <td className="qc-slashed-zero px-5 py-3 font-bold tabular-nums text-heading">{formatInr(row.total)}</td>
                    <td className="qc-slashed-zero px-5 py-3 tabular-nums">
                      <StatusBadge status={row.expiring > 0 ? 'Pending' : 'Active'} />
                      <span className="ml-2 text-muted">{row.expiring} due</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (moduleId === 'products') {
    const rows: Record<string, unknown>[] =
      apiProducts.length > 0
        ? apiProducts
        : PRODUCT_TABS.map((t) => ({
            id: `PROD-${t.id.toUpperCase()}`,
            name: `${t.label} Insurance`,
            category: t.id.toUpperCase(),
            insurer: { name: 'QuickCover Configured Carrier Panel' },
            basePremium: t.basePremium,
            version: 'v1.0',
            isActive: true,
            description: t.description,
          }));
    const filtered = rows.filter((r) => matchesSearch(r, searchQuery));
    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Product Code', id: 'id', accessorFn: (r) => readStr(r, 'code', readStr(r, 'id')), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 14)}</span> },
      { header: 'Product Title', id: 'name', accessorFn: (r) => readStr(r, 'name'), cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Category', id: 'category', accessorFn: (r) => readStr(r, 'category') },
      { header: 'Authorized Carrier', id: 'insurer', accessorFn: (r) => readNestedStr(r, ['insurer', 'name']) },
      { header: 'Indicative Base Rate', id: 'base', accessorFn: (r) => formatInr(r.basePremium), cell: (i) => <span className="qc-slashed-zero font-bold tabular-nums">{String(i.getValue())}</span> },
      { header: 'Status', id: 'active', accessorFn: (r) => (r.isActive === false ? 'Inactive' : 'Active'), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
    ];

    return (
      <PermissionGate role={activeRole} permission="products:manage">
        <DataTable
          data={filtered}
          columns={columns}
          onRowClick={(row) =>
            onInspectRecord({
              title: readStr(row, 'name'),
              subtitle: readStr(row, 'id'),
              status: row.isActive === false ? 'Inactive' : 'Active',
              source: apiProducts.length > 0 ? 'PostgreSQL' : 'Local Preview',
              fields: [
                { label: 'Category', value: readStr(row, 'category') },
                { label: 'Insurer', value: readNestedStr(row, ['insurer', 'name']) },
                { label: 'Indicative Base', value: formatInr(row.basePremium) },
                { label: 'Description', value: readStr(row, 'description', 'Versioned insurance product schema') },
              ],
              raw: row,
            })
          }
        />
      </PermissionGate>
    );
  }

  if (moduleId === 'insurers') {
    const rows: Record<string, unknown>[] =
      apiInsurers.length > 0
        ? apiInsurers
        : [
            { id: 'INS-ADAPTER-GENERAL', name: 'General Insurance Partner Pool', code: 'GIP-IND', status: 'Pending Credentials', _count: { products: 5, policies: policies.filter((p) => p.category !== 'Life').length } },
            { id: 'INS-ADAPTER-HEALTH', name: 'Standalone Health Carrier Adapter', code: 'SHA-IND', status: 'Pending Credentials', _count: { products: 1, policies: policies.filter((p) => p.category === 'Health').length } },
            { id: 'INS-ADAPTER-LIFE', name: 'Term Life Underwriting Adapter', code: 'TLA-IND', status: 'Pending Credentials', _count: { products: 1, policies: policies.filter((p) => p.category === 'Life').length } },
          ];
    const filtered = rows.filter((r) => matchesSearch(r, searchQuery));
    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Adapter ID', id: 'id', accessorFn: (r) => readStr(r, 'code', readStr(r, 'id')), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Carrier / Adapter Name', id: 'name', accessorFn: (r) => readStr(r, 'name'), cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Linked Products', id: 'prod', accessorFn: (r) => readNestedStr(r, ['_count', 'products'], '0') },
      { header: 'Issued Policies', id: 'pol', accessorFn: (r) => readNestedStr(r, ['_count', 'policies'], '0') },
      { header: 'Adapter State', id: 'status', accessorFn: (r) => readStr(r, 'status', 'Active'), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
    ];

    return (
      <PermissionGate role={activeRole} permission="insurers:manage">
        <div className="space-y-4">
          <p className="rounded-2xl border border-border bg-surface px-4 py-3 text-xs text-muted">
            Production carrier quotes and policy issuance activate automatically once authorized IRDAI insurer API keys are supplied in `backend/.env`.
          </p>
          <DataTable data={filtered} columns={columns} />
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'quotes' || moduleId === 'proposals' || moduleId === 'underwriting') {
    const sourceMap = {
      quotes: { list: apiQuotes, empty: 'No quotes persisted yet. Submit a quote via Quick Quote Studio with PostgreSQL active.', label: 'Quote' },
      proposals: { list: apiProposals, empty: 'No submitted customer proposals awaiting review in PostgreSQL.', label: 'Proposal' },
      underwriting: { list: apiUnderwriting, empty: 'No medical or risk underwriting referrals queued currently.', label: 'Underwriting Referral' },
    }[moduleId];

    const filtered = sourceMap.list.filter((r) => matchesSearch(r, searchQuery));
    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: `${sourceMap.label} Ref`, id: 'id', accessorFn: (r) => readStr(r, 'referenceNumber', readStr(r, 'id')), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 16)}</span> },
      { header: 'Product / Line', id: 'prod', accessorFn: (r) => readNestedStr(r, ['product', 'name'], readNestedStr(r, ['quote', 'product', 'name'], readStr(r, 'category', 'Insurance'))) },
      { header: 'Customer / Proposer', id: 'cust', accessorFn: (r) => readNestedStr(r, ['customer', 'fullName'], readStr(r, 'riskSummary', 'Applicant')) },
      { header: 'Amount', id: 'amt', accessorFn: (r) => (r.totalPremium || r.calculatedPremium ? formatInr(r.totalPremium ?? r.calculatedPremium) : '—'), cell: (i) => <span className="qc-slashed-zero font-bold tabular-nums">{String(i.getValue())}</span> },
      { header: 'Status', id: 'status', accessorFn: (r) => readStr(r, 'status', readStr(r, 'decision', 'SUBMITTED')), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
      { header: 'Created', id: 'dt', accessorFn: (r) => formatShortDate(r.createdAt) },
    ];

    return (
      <PermissionGate role={activeRole} permission="operations:view">
        <DataTable
          data={filtered}
          columns={columns}
          emptyMessage={sourceMap.empty}
          onRowClick={(row) =>
            onInspectRecord({
              title: `${sourceMap.label} Details`,
              subtitle: readStr(row, 'id'),
              status: readStr(row, 'status', readStr(row, 'decision', 'Pending')),
              source: 'PostgreSQL',
              fields: [
                { label: 'Created', value: formatShortDate(row.createdAt) },
                { label: 'Updated', value: formatShortDate(row.updatedAt) },
              ],
              raw: row,
            })
          }
        />
      </PermissionGate>
    );
  }

  if (moduleId === 'policies') {
    const rows: Record<string, unknown>[] =
      apiPolicies.length > 0
        ? apiPolicies
        : policies.map((p) => ({
            id: p.id,
            policyNumber: p.id,
            productName: p.product,
            category: p.category,
            insuredObject: p.insuredObject,
            customerName: p.nominee || p.holderMobile,
            totalPremium: p.totalPremium,
            validTill: p.validTill,
            status: p.status,
            sourceObj: p,
          }));

    const filtered = rows
      .filter((r) => policyStatusFilter === 'ALL' || readStr(r, 'status') === policyStatusFilter)
      .filter((r) => matchesSearch(r, searchQuery));

    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Policy No.', id: 'id', accessorFn: (r) => readStr(r, 'policyNumber', readStr(r, 'id')), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 16)}</span> },
      { header: 'Product', id: 'prod', accessorFn: (r) => readNestedStr(r, ['product', 'name'], readStr(r, 'productName')) },
      { header: 'Subject / Vehicle', id: 'subj', accessorFn: (r) => readStr(r, 'insuredObject', readNestedStr(r, ['customer', 'fullName'], readStr(r, 'customerName'))) },
      { header: 'Total Premium', id: 'prem', accessorFn: (r) => formatInr(r.totalPremium ?? r.grossPremium), cell: (i) => <span className="qc-slashed-zero font-bold tabular-nums">{String(i.getValue())}</span> },
      { header: 'Expiry', id: 'exp', accessorFn: (r) => readStr(r, 'validTill', formatShortDate(r.endDate)) },
      { header: 'Status', id: 'st', accessorFn: (r) => readStr(r, 'status'), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
    ];

    return (
      <PermissionGate role={activeRole} permission="operations:view">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'Active', 'Expiring Soon'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setPolicyStatusFilter(status)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  policyStatusFilter === status
                    ? 'bg-primary text-white'
                    : 'border border-border bg-surface text-body hover:border-primary/50 hover:text-heading'
                }`}
              >
                {status === 'ALL' ? 'All Policies' : status}
              </button>
            ))}
          </div>

          <DataTable
            data={filtered}
            columns={columns}
            onRowClick={(row) =>
              onInspectRecord({
                title: readStr(row, 'policyNumber', readStr(row, 'id')),
                subtitle: readNestedStr(row, ['product', 'name'], readStr(row, 'productName')),
                status: readStr(row, 'status'),
                source: apiPolicies.length > 0 ? 'PostgreSQL' : 'Local Preview',
                fields: [
                  { label: 'Subject', value: readStr(row, 'insuredObject', 'Protected Asset / Member') },
                  { label: 'Total Premium', value: formatInr(row.totalPremium ?? row.grossPremium) },
                  { label: 'Valid Till', value: readStr(row, 'validTill', formatShortDate(row.endDate)) },
                ],
                raw: row,
              })
            }
          />
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'claims') {
    const mergedClaims: { id: string; policyId: string; type: string; desc: string; status: string; updatedAt: string; local: boolean }[] =
      apiClaims.length > 0
        ? apiClaims.map((c) => ({
            id: readStr(c, 'claimNumber', readStr(c, 'id')),
            policyId: readNestedStr(c, ['policy', 'policyNumber'], readStr(c, 'policyId')),
            type: readStr(c, 'claimType', 'General'),
            desc: readStr(c, 'description', 'Claim submission'),
            status: readStr(c, 'status'),
            updatedAt: formatShortDate(c.updatedAt ?? c.createdAt),
            local: false,
          }))
        : claims.map((c) => ({
            id: c.id,
            policyId: c.policyId,
            type: c.policyType,
            desc: c.description,
            status: c.status,
            updatedAt: c.updatedAt,
            local: true,
          }));

    const filtered = mergedClaims
      .filter((c) => claimFilter === 'ALL' || c.status === claimFilter)
      .filter((c) => matchesSearch(c, searchQuery));

    const columns: ColumnDef<(typeof mergedClaims)[number], unknown>[] = [
      { header: 'Claim ID', accessorKey: 'id', cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 14)}</span> },
      { header: 'Policy Ref', accessorKey: 'policyId' },
      { header: 'Line', accessorKey: 'type' },
      { header: 'Summary', accessorKey: 'desc', cell: (i) => <span className="line-clamp-1 max-w-[260px] text-body">{String(i.getValue())}</span> },
      { header: 'Updated', accessorKey: 'updatedAt' },
      {
        header: 'Stage & Action',
        accessorKey: 'status',
        cell: (i) => {
          const item = i.row.original;
          return (
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={item.status} />
              {item.local && item.status !== 'Settled' && (
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onAdvanceClaim(item.id);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-white hover:bg-primary-hover"
                >
                  <span>Advance</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        },
      },
    ];

    return (
      <PermissionGate role={activeRole} permission="claims:approve">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {['ALL', 'Registered', 'Inspection In Progress', 'Approved', 'Settled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setClaimFilter(st)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  claimFilter === st
                    ? 'bg-primary text-white'
                    : 'border border-border bg-surface text-body hover:border-primary/50 hover:text-heading'
                }`}
              >
                {st === 'ALL' ? 'All Claims' : st}
              </button>
            ))}
          </div>

          <DataTable
            data={filtered}
            columns={columns}
            onRowClick={(row) =>
              onInspectRecord({
                title: `Claim ${row.id}`,
                subtitle: `Policy: ${row.policyId}`,
                status: row.status,
                source: dbConnected ? 'PostgreSQL' : 'Local Preview',
                fields: [
                  { label: 'Product Line', value: row.type },
                  { label: 'Last Updated', value: row.updatedAt },
                  { label: 'Incident Notes', value: row.desc },
                ],
                raw: row as unknown as Record<string, unknown>,
              })
            }
          />
        </div>
      </PermissionGate>
    );
  }

  // 'renewals'
  const renewalRows = policies.filter((p) => matchesSearch(p, searchQuery));
  const renewalCols: ColumnDef<PolicyRecord, unknown>[] = [
    { header: 'Policy ID', accessorKey: 'id', cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue())}</span> },
    { header: 'Product', accessorKey: 'product', cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
    { header: 'Insured Object', accessorKey: 'insuredObject' },
    { header: 'NCB Continuity', accessorFn: (r) => `${r.ncbPct ?? 0}%`, id: 'ncb', cell: (i) => <span className="qc-slashed-zero font-bold text-primary">{String(i.getValue())}</span> },
    { header: 'Expiry Date', accessorKey: 'validTill' },
    {
      header: 'Status & Renewal',
      accessorKey: 'status',
      cell: (i) => {
        const p = i.row.original;
        return (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={p.status} />
            <button
              type="button"
              onClick={(ev) => {
                ev.stopPropagation();
                onRenewPolicy(p.id);
              }}
              className="cursor-pointer rounded-lg border border-primary/40 bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-brand-deep hover:bg-primary hover:text-white dark:bg-[#0c3825] dark:text-primary"
            >
              Renew Policy
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <PermissionGate role={activeRole} permission="operations:view">
      <DataTable data={renewalRows} columns={renewalCols} />
    </PermissionGate>
  );
}
