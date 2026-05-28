'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import type { ApiEndpoint } from '@/lib/types';

export default function EndpointsPage() {
  const [items, setItems] = useState<ApiEndpoint[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/endpoints');
      setItems(data.data);
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function remove(id: number) {
    if (!confirm('Delete this endpoint?')) return;
    await api.delete(`/endpoints/${id}`);
    load();
  }

  return (
    <div>
      <PageHeader
        title="API Endpoints"
        description="Configure data sources and destinations."
        action={<Link href="/dashboard/endpoints/new" className="btn-primary">New endpoint</Link>}
      />

      <div className="card">
        <div className="card-body">
          {loading ? (
            <p className="text-sm text-gray-500">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-gray-500">No endpoints yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th><th>Provider</th><th>Model</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((e) => (
                    <tr key={e.id}>
                      <td className="font-medium">{e.endpoint_name}</td>
                      <td>{e.model_provider}</td>
                      <td className="text-gray-600">{e.model_name}</td>
                      <td>
                        <span className={e.status === 'active' ? 'badge-active' : 'badge-inactive'}>
                          {e.status}
                        </span>
                      </td>
                      <td className="space-x-2">
                        <Link href={`/dashboard/endpoints/${e.id}`} className="text-brand-600 hover:underline">
                          Edit
                        </Link>
                        <Link href={`/dashboard/run?endpoint=${e.id}`} className="text-gray-700 hover:underline">
                          Run
                        </Link>
                        <button onClick={() => remove(e.id)} className="text-gray-500 hover:text-brand-600">
                          Delete
                        </button>
                      </td>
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
