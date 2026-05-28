'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import type { ApiEndpoint, SummaryLog } from '@/lib/types';

export default function OverviewPage() {
  const [endpoints, setEndpoints] = useState<ApiEndpoint[]>([]);
  const [logs, setLogs] = useState<SummaryLog[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [e, l] = await Promise.all([
          api.get('/endpoints'),
          api.get('/summary/logs?limit=10'),
        ]);
        setEndpoints(e.data.data);
        setLogs(l.data.data);
      } catch {}
    })();
  }, []);

  const active = endpoints.filter((e) => e.status === 'active').length;
  const errors = logs.filter((l) => l.response_status === 'error').length;

  return (
    <div>
      <PageHeader title="Overview" description="Real-time platform status." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Stat label="Endpoints" value={endpoints.length} />
        <Stat label="Active endpoints" value={active} />
        <Stat label="Recent errors" value={errors} accent />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold">Latest summaries</h2>
        </div>
        <div className="card-body">
          {logs.length === 0 ? (
            <p className="text-sm text-gray-500">No runs yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>ID</th><th>Endpoint</th><th>Status</th><th>Created</th></tr>
                </thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td>#{l.id}</td>
                      <td>{l.endpoint_id ?? '—'}</td>
                      <td>{l.response_status}</td>
                      <td>{new Date(l.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="card card-body">
      <div className="label">{label}</div>
      <div className={`mt-1 text-3xl font-semibold ${accent ? 'text-brand-600' : 'text-gray-900'}`}>
        {value}
      </div>
    </div>
  );
}
