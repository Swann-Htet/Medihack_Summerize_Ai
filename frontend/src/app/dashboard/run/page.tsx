'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import type { ApiEndpoint } from '@/lib/types';

export default function RunPage() {
  const sp = useSearchParams();
  const [items, setItems] = useState<ApiEndpoint[]>([]);
  const [endpointId, setEndpointId] = useState<string>(sp.get('endpoint') || '');
  const [dryRun, setDryRun] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/endpoints').then(({ data }) => setItems(data.data));
  }, []);

  async function run() {
    if (!endpointId) return;
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await api.post(`/summary/run/${endpointId}`, { dryRun });
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Run failed');
    } finally { setRunning(false); }
  }

  return (
    <div>
      <PageHeader title="Run Pipeline" description="Fetch → summarize → dispatch." />

      <div className="card mb-6">
        <div className="card-body grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="label">Endpoint</label>
            <select className="input mt-1" value={endpointId}
              onChange={(e) => setEndpointId(e.target.value)}>
              <option value="">— select —</option>
              {items.map((e) => (
                <option key={e.id} value={e.id}>{e.endpoint_name}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={dryRun} onChange={(e) => setDryRun(e.target.checked)} />
            Dry run (skip PUT)
          </label>
          <button onClick={run} disabled={!endpointId || running} className="btn-primary">
            {running ? 'Running…' : 'Run pipeline'}
          </button>
          <button
            type="button"
            disabled={!endpointId}
            onClick={() => {
              const url = `/dashboard/run-live?endpoint=${endpointId}`;
              window.open(url, '_blank', 'noopener,width=1280,height=900');
            }}
            className="btn-outline"
          >
            Open Live Runner ↗
          </button>
        </div>
      </div>

      {error && <div className="text-sm text-brand-600 mb-4">{error}</div>}

      {result && (
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold">Result — {result.processed} record(s)</h2>
          </div>
          <div className="card-body space-y-4">
            {result.results?.map((r: any, i: number) => (
              <div key={i} className="border border-gray-200 rounded-md p-3">
                <div className="text-xs text-gray-500 mb-2">
                  Record {i + 1} · PUT status: {r.putStatus || '—'} · Log #{r.logId || '—'}
                </div>
                {r.error ? (
                  <pre className="text-xs text-brand-600">{r.error}</pre>
                ) : (
                  <pre className="text-xs font-mono whitespace-pre-wrap bg-gray-50 p-3 rounded">
                    {JSON.stringify(r.summary, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
