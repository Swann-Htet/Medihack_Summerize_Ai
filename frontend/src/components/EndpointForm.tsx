'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import type { ApiEndpoint } from '@/lib/types';

type Mode = 'create' | 'edit';

interface Props {
  mode: Mode;
  id?: string;
}

const empty: Partial<ApiEndpoint> = {
  endpoint_name: '',
  get_url: '',
  put_url: '',
  api_key: '',
  auth_header: '',
  model_provider: 'gemini',
  model_name: 'gemini-2.5-flash',
  prompt_template: '',
  status: 'active',
};

export default function EndpointForm({ mode, id }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<Partial<ApiEndpoint>>(empty);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && id) {
      api.get(`/endpoints/${id}`).then(({ data }) => setForm(data.data));
    }
  }, [mode, id]);

  function set<K extends keyof ApiEndpoint>(k: K, v: ApiEndpoint[K] | string | null) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        ...form,
        put_url: form.put_url || null,
        api_key: form.api_key || null,
        auth_header: form.auth_header || null,
        prompt_template: form.prompt_template || null,
      };
      if (mode === 'create') await api.post('/endpoints', payload);
      else await api.put(`/endpoints/${id}`, payload);
      router.push('/dashboard/endpoints');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Endpoint</h2></div>
        <div className="card-body space-y-4">
          <Field label="Endpoint name">
            <input className="input" value={form.endpoint_name || ''}
              onChange={(e) => set('endpoint_name', e.target.value)} required />
          </Field>
          <Field label="GET URL">
            <input className="input" type="url" value={form.get_url || ''}
              onChange={(e) => set('get_url', e.target.value)} required />
          </Field>
          <Field label="PUT URL (optional)">
            <input className="input" type="url" value={form.put_url || ''}
              onChange={(e) => set('put_url', e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Auth header name">
              <input className="input" placeholder="Authorization or X-API-Key"
                value={form.auth_header || ''} onChange={(e) => set('auth_header', e.target.value)} />
            </Field>
            <Field label="API key">
              <input className="input" type="password" value={form.api_key || ''}
                onChange={(e) => set('api_key', e.target.value)} />
            </Field>
          </div>
          <Field label="Status">
            <select className="input" value={form.status || 'active'}
              onChange={(e) => set('status', e.target.value as 'active' | 'inactive')}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2 className="font-semibold">AI &amp; Prompt</h2></div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Provider">
              <select className="input" value={form.model_provider || 'gemini'}
                onChange={(e) => set('model_provider', e.target.value as 'gemini' | 'nvidia')}>
                <option value="gemini">Gemini</option>
                <option value="nvidia">NVIDIA</option>
              </select>
            </Field>
            <Field label="Model name">
              <input className="input" value={form.model_name || ''}
                onChange={(e) => set('model_name', e.target.value)} required />
            </Field>
          </div>
          <Field label="Prompt template">
            <textarea className="input font-mono text-xs" rows={14}
              placeholder="Use {{data}}, {{rules}}, {{format}}, {{instructions}} tokens."
              value={form.prompt_template || ''}
              onChange={(e) => set('prompt_template', e.target.value)} />
          </Field>
        </div>
      </div>

      {error && (
        <div className="lg:col-span-2 text-sm text-brand-600">{error}</div>
      )}

      <div className="lg:col-span-2 flex gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : mode === 'create' ? 'Create endpoint' : 'Save changes'}
        </button>
        <button type="button" className="btn-ghost" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
