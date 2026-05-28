'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import type { ApiEndpoint } from '@/lib/types';

export default function PromptsPage() {
  const [items, setItems] = useState<ApiEndpoint[]>([]);
  const [selected, setSelected] = useState<ApiEndpoint | null>(null);
  const [template, setTemplate] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    api.get('/endpoints').then(({ data }) => setItems(data.data));
  }, []);

  useEffect(() => {
    setTemplate(selected?.prompt_template || '');
    setStatus(null);
  }, [selected]);

  async function save() {
    if (!selected) return;
    setStatus('Saving…');
    await api.put(`/endpoints/${selected.id}`, { prompt_template: template });
    setStatus('Saved');
  }

  return (
    <div>
      <PageHeader title="Prompt Engineering" description="Per-endpoint prompt templates." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1">
          <div className="card-header"><h2 className="font-semibold">Endpoints</h2></div>
          <div className="card-body space-y-1">
            {items.map((e) => (
              <button key={e.id} onClick={() => setSelected(e)}
                className={`block w-full text-left rounded-md px-3 py-2 text-sm ${
                  selected?.id === e.id ? 'bg-brand-50 text-brand-700' : 'hover:bg-gray-50'
                }`}>
                {e.endpoint_name}
                <div className="text-xs text-gray-500">{e.model_provider} · {e.model_name}</div>
              </button>
            ))}
            {items.length === 0 && <p className="text-sm text-gray-500">No endpoints.</p>}
          </div>
        </div>

        <div className="card lg:col-span-2">
          <div className="card-header">
            <h2 className="font-semibold">
              {selected ? `Template — ${selected.endpoint_name}` : 'Select an endpoint'}
            </h2>
            {status && <span className="text-xs text-gray-500">{status}</span>}
          </div>
          <div className="card-body space-y-3">
            <textarea
              className="input font-mono text-xs"
              rows={20}
              disabled={!selected}
              value={template}
              placeholder="Use tokens: {{data}}, {{rules}}, {{format}}, {{instructions}}, {{system_prompt}}"
              onChange={(e) => setTemplate(e.target.value)}
            />
            <div className="flex gap-3">
              <button onClick={save} disabled={!selected} className="btn-primary">Save template</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
