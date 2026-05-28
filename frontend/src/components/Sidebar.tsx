'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/authStore';

const nav = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/endpoints', label: 'API Endpoints' },
  { href: '/dashboard/models', label: 'AI Models' },
  { href: '/dashboard/prompts', label: 'Prompt Engineering' },
  { href: '/dashboard/run', label: 'Run Pipeline' },
  { href: '/dashboard/run-live', label: 'Live AI Runner' },
  { href: '/dashboard/logs', label: 'Summary Logs' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, hydrate } = useAuth();

  useEffect(() => { hydrate(); }, [hydrate]);

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-gray-200 bg-white">
      <div className="px-6 py-5 border-b border-gray-100">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-md bg-brand-500 inline-block" />
          <span className="font-semibold tracking-tight">AI Summary</span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                active
                  ? 'bg-brand-50 text-brand-700 border border-brand-100'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100 text-sm">
        <div className="font-medium text-gray-900">{user?.username || 'Guest'}</div>
        <div className="text-gray-500 truncate">{user?.email}</div>
        <button
          onClick={() => { logout(); router.push('/login'); }}
          className="btn-outline mt-3 w-full"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
