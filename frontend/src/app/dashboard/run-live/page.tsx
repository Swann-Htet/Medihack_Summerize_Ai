'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import PageHeader from '@/components/PageHeader';

type RecordRow = Record<string, any>;
type Status = 'pending' | 'sending' | 'thinking' | 'writing' | 'done' | 'error';

interface RowState {
  status: Status;
  startedAt?: number;
  elapsedMs?: number;
  summary?: any;
  error?: string;
  putStatus?: string;
  logId?: number;
}

interface EndpointInfo {
  id: number;
  endpoint_name: string;
  model_provider: 'gemini' | 'nvidia';
  model_name: string;
  get_url: string;
  put_url: string | null;
}

const STATUS_LABEL: Record<Status, string> = {
  pending: 'Pending',
  sending: 'Sending to AI',
  thinking: 'AI thinking…',
  writing: 'Writing result',
  done: 'Done',
  error: 'Error',
};

const STATUS_COLOR: Record<Status, string> = {
  pending: 'bg-gray-100 text-gray-600 border-gray-200',
  sending: 'bg-amber-50 text-amber-700 border-amber-200',
  thinking: 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse',
  writing: 'bg-blue-50 text-blue-700 border-blue-200',
  done: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  error: 'bg-brand-50 text-brand-700 border-brand-200',
};

export default function RunLivePage() {
  const sp = useSearchParams();
  const [endpointId, setEndpointId] = useState<string>(sp.get('endpoint') || '');
  const [endpoints, setEndpoints] = useState<EndpointInfo[]>([]);
  const [endpoint, setEndpoint] = useState<EndpointInfo | null>(null);
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [rows, setRows] = useState<RowState[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [dryRun, setDryRun] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/endpoints').then(({ data }) => setEndpoints(data.data));
  }, []);

  async function loadRecords() {
    if (!endpointId) return;
    setError(null);
    setRows([]);
    try {
      const { data } = await api.get(`/summary/records/${endpointId}`);
      setEndpoint(data.endpoint);
      setRecords(data.records);
      setRows(data.records.map(() => ({ status: 'pending' as Status })));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load records');
    }
  }

  useEffect(() => {
    if (endpointId) loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpointId]);

  function updateRow(i: number, patch: Partial<RowState>) {
    setRows((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], ...patch };
      return next;
    });
  }

  async function runAll() {
    if (!endpointId || !records.length) return;
    setRunning(true);
    setError(null);
    setRows(records.map(() => ({ status: 'pending' as Status })));
    for (let i = 0; i < records.length; i++) {
      setActive(i);
      const startedAt = Date.now();
      updateRow(i, { status: 'sending', startedAt });
      // brief visual transition to "thinking"
      setTimeout(() => updateRow(i, { status: 'thinking' }), 250);
      try {
        const { data } = await api.post(`/summary/summarize/${endpointId}`, {
          record: records[i],
          dryRun,
        });
        if (data.error) {
          updateRow(i, {
            status: 'error',
            error: data.error,
            elapsedMs: Date.now() - startedAt,
          });
        } else {
          updateRow(i, { status: 'writing' });
          updateRow(i, {
            status: 'done',
            summary: data.summary,
            putStatus: data.putStatus,
            logId: data.logId,
            elapsedMs: data.elapsedMs ?? Date.now() - startedAt,
          });
        }
      } catch (err: any) {
        updateRow(i, {
          status: 'error',
          error: err.response?.data?.message || err.message,
          elapsedMs: Date.now() - startedAt,
        });
      }
    }
    setActive(null);
    setRunning(false);
  }

  const stats = useMemo(() => {
    const done = rows.filter((r) => r.status === 'done').length;
    const errs = rows.filter((r) => r.status === 'error').length;
    return { done, errs, total: rows.length };
  }, [rows]);

  return (
    <div>
      <PageHeader
        title="Live AI Runner"
        description="Watch each record flow through the AI in real time."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="card lg:col-span-2">
          <div className="card-body grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="label">Endpoint</label>
              <select
                className="input mt-1"
                value={endpointId}
                onChange={(e) => setEndpointId(e.target.value)}
                disabled={running}
              >
                <option value="">— select —</option>
                {endpoints.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.endpoint_name}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={dryRun}
                onChange={(e) => setDryRun(e.target.checked)}
                disabled={running}
              />
              Dry run (skip PUT)
            </label>
            <button
              onClick={runAll}
              disabled={!endpointId || running || !records.length}
              className="btn-primary"
            >
              {running ? `Running ${stats.done + stats.errs}/${stats.total}…` : 'Run all'}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-sm">Model</h2>
          </div>
          <div className="card-body space-y-2 text-sm">
            {endpoint ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Provider</span>
                  <span className="badge bg-gray-100 text-gray-700 border border-gray-200 uppercase">
                    {endpoint.model_provider}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Model</span>
                  <span className="font-mono text-xs">{endpoint.model_name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Records</span>
                  <span className="font-mono text-xs">{records.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Progress</span>
                  <span className="font-mono text-xs">
                    {stats.done}/{stats.total} done · {stats.errs} error
                  </span>
                </div>
              </>
            ) : (
              <div className="text-gray-400 text-xs">Select an endpoint to load records.</div>
            )}
          </div>
        </div>
      </div>

      {error && <div className="text-sm text-brand-600 mb-4">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: patient list */}
        <div className="lg:col-span-1 space-y-2">
          {records.map((rec, i) => (
            <PatientCard
              key={i}
              index={i}
              record={rec}
              state={rows[i]}
              active={active === i}
            />
          ))}
          {!records.length && (
            <div className="text-xs text-gray-400 italic">No records loaded.</div>
          )}
        </div>

        {/* Right: live detail of active / last-clicked */}
        <div className="lg:col-span-2 space-y-4">
          {rows.map((state, i) =>
            state.status === 'pending' ? null : (
              <DetailCard
                key={i}
                index={i}
                record={records[i]}
                state={state}
                isActive={active === i}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}

function PatientCard({
  index,
  record,
  state,
  active,
}: {
  index: number;
  record: RecordRow;
  state: RowState;
  active: boolean;
}) {
  const symptoms = collectSymptoms(record);
  const name = record.name || record.patient_name || `Record ${index + 1}`;
  const status = state?.status || 'pending';
  return (
    <div
      className={`card border ${
        active ? 'ring-2 ring-brand-500 border-brand-200' : 'border-gray-200'
      }`}
    >
      <div className="card-body py-3 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">{name}</div>
            <div className="text-[10px] text-gray-500">
              {record.patient_id || `#${index + 1}`}
              {record.age ? ` · ${record.age}y` : ''}
              {record.gender ? ` · ${record.gender}` : ''}
            </div>
          </div>
          <span className={`badge border ${STATUS_COLOR[status]}`}>
            {STATUS_LABEL[status]}
          </span>
        </div>
        {record.diagnosis && (
          <div className="text-xs">
            <span className="text-gray-500">Diagnosis: </span>
            <span className="font-medium">{record.diagnosis}</span>
          </div>
        )}
        {symptoms.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {symptoms.map((s, k) => (
              <span
                key={k}
                className="text-[10px] bg-gray-100 border border-gray-200 rounded-full px-2 py-0.5"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailCard({
  index,
  record,
  state,
  isActive,
}: {
  index: number;
  record: RecordRow;
  state: RowState;
  isActive: boolean;
}) {
  const name = record.name || record.patient_name || `Record ${index + 1}`;
  return (
    <div
      className={`card ${
        isActive ? 'border-brand-300 shadow-md' : ''
      }`}
    >
      <div className="card-header">
        <div>
          <h3 className="font-semibold text-sm">
            {name}{' '}
            <span className="text-gray-400 font-normal">
              · {record.patient_id || `#${index + 1}`}
            </span>
          </h3>
          <div className="text-[11px] text-gray-500">
            {STATUS_LABEL[state.status]}
            {state.elapsedMs != null && ` · ${state.elapsedMs} ms`}
            {state.putStatus && ` · PUT ${state.putStatus}`}
            {state.logId && ` · log #${state.logId}`}
          </div>
        </div>
        <span className={`badge border ${STATUS_COLOR[state.status]}`}>
          {STATUS_LABEL[state.status]}
        </span>
      </div>
      <div className="card-body grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <div className="label mb-1">Input</div>
          <pre className="text-[11px] font-mono whitespace-pre-wrap bg-gray-50 border border-gray-200 rounded p-2 max-h-72 overflow-auto">
            {JSON.stringify(record, null, 2)}
          </pre>
        </div>
        <div>
          <div className="label mb-1">AI output</div>
          {state.error ? (
            <pre className="text-[11px] text-brand-600 bg-brand-50 border border-brand-200 rounded p-2 whitespace-pre-wrap">
              {state.error}
            </pre>
          ) : state.summary ? (
            <pre className="text-[11px] font-mono whitespace-pre-wrap bg-emerald-50 border border-emerald-200 rounded p-2 max-h-72 overflow-auto">
              {JSON.stringify(state.summary, null, 2)}
            </pre>
          ) : (
            <div className="text-[11px] text-gray-400 italic p-2">
              Waiting for AI…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Pull anything that looks like a symptom/condition into a chip list. */
function collectSymptoms(record: RecordRow): string[] {
  const out: string[] = [];
  const push = (v: unknown) => {
    if (typeof v === 'string' && v.trim()) out.push(v.trim());
  };
  if (Array.isArray(record.symptoms)) record.symptoms.forEach(push);
  if (Array.isArray(record.medications)) record.medications.forEach(push);
  if (Array.isArray(record.allergies)) record.allergies.forEach((a: string) => push(`allergy: ${a}`));
  if (record.vital_signs && typeof record.vital_signs === 'object') {
    const v = record.vital_signs;
    if (v.blood_pressure) out.push(`BP ${v.blood_pressure}`);
    if (v.heart_rate) out.push(`HR ${v.heart_rate}`);
    if (v.oxygen_level) out.push(`O₂ ${v.oxygen_level}%`);
  }
  return out.slice(0, 12);
}
