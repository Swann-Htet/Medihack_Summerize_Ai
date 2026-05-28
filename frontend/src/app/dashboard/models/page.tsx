'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import type { AiModel } from '@/lib/types';

export default function ModelsPage() {
  const [items, setItems] = useState<AiModel[]>([]);
  const [provider, setProvider] = useState<'gemini' | 'nvidia'>('gemini');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');

  async function load() {
    const { data } = await api.get('/ai-models');
    setItems(data.data);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/ai-models', {
      provider_name: provider,
      model_name: model,
      api_key: apiKey || null,
      status: 'active',
    });
    setModel(''); setApiKey('');
    load();
  }

  async function remove(id: number) {
    if (!confirm('Remove model?')) return;
    await api.delete(`/ai-models/${id}`);
    load();
  }

  return (
    <div>
      <PageHeader title="AI Models" description="Manage provider models and API keys." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={add} className="card lg:col-span-1">
          <div className="card-header"><h2 className="font-semibold">Add model</h2></div>
          <div className="card-body space-y-3">
            <div>
              <label className="label">Provider</label>
              <select className="input mt-1" value={provider}
                onChange={(e) => setProvider(e.target.value as 'gemini' | 'nvidia')}>
                <option value="gemini">Gemini</option>
                <option value="nvidia">NVIDIA</option>
              </select>
            </div>
            <div>
              <label className="label">Model name</label>
              <input className="input mt-1" value={model} onChange={(e) => setModel(e.target.value)}
                placeholder="gemini-2.5-flash" required />
            </div>
            <div>
              <label className="label">API key (optional)</label>
              <input className="input mt-1" type="password" value={apiKey}
                onChange={(e) => setApiKey(e.target.value)} />
            </div>
            <button className="btn-primary w-full">Save model</button>
          </div>
        </form>

        <div className="card lg:col-span-2">
          <div className="card-header"><h2 className="font-semibold">Registered models</h2></div>
          <div className="card-body">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Provider</th><th>Model</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {items.map((m) => (
                    <tr key={m.id}>
                      <td>{m.provider_name}</td>
                      <td className="font-mono text-xs">{m.model_name}</td>
                      <td>
                        <span className={m.status === 'active' ? 'badge-active' : 'badge-inactive'}>
                          {m.status}
                        </span>
                      </td>
                      <td>
                        <button onClick={() => remove(m.id)} className="text-gray-500 hover:text-brand-600">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr><td colSpan={4} className="text-sm text-gray-500">No models registered.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
