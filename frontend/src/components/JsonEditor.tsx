'use client';

interface Props {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}

export default function JsonEditor({ value, onChange, rows = 12, placeholder }: Props) {
  let valid = true;
  if (value && value.trim()) {
    try { JSON.parse(value); } catch { valid = false; }
  }
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder || '{ }'}
        className={`input font-mono text-xs leading-5 ${valid ? '' : 'border-brand-500 focus:ring-brand-500'}`}
      />
      <div className="mt-1 text-xs">
        {valid ? (
          <span className="text-gray-500">Valid JSON</span>
        ) : (
          <span className="text-brand-600">Invalid JSON</span>
        )}
      </div>
    </div>
  );
}
