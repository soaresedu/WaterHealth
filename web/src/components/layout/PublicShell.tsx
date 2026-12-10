import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Button } from '@heroui/react';
import { Droplets, Menu, X } from 'lucide-react';
import { currentUser, useHydroStore } from '../../mocks/store';

const links = [
  { to: '/', label: 'Observatório', end: true },
  { to: '/mapa', label: 'Mapa' },
  { to: '/analises', label: 'Análises' },
];

export function PublicShell() {
  const [open, setOpen] = useState(false);
  const session = useHydroStore((s) => s.session);
  const user = useHydroStore((s) => currentUser(s));

  return (
    <div className="min-h-screen bg-[#eef3f8] text-slate-800">
      <header className="sticky top-0 z-40 border-b border-[#e4ebf3] bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6">
          <Button
            isIconOnly
            variant="light"
            className="lg:hidden"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onPress={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <NavLink to="/" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e7f4f8] text-[#1a5f7a]">
              <Droplets className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold leading-tight text-slate-900">HydroMetric</span>
              <span className="block truncate text-[11px] text-slate-500">Qualidade da água · BH Leste</span>
            </span>
          </NavLink>

          <nav className="mx-auto hidden items-center gap-1 rounded-full bg-[#f3f6fa] p-1 lg:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 text-sm transition-colors ${
                    isActive ? 'bg-white font-medium text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <Button
            as={NavLink}
            to={session ? '/admin' : '/entrar'}
            color="primary"
            size="sm"
            className="ml-auto shrink-0 rounded-full px-4"
          >
            {session ? user?.nome?.split(' ')[0] || 'Área interna' : 'Área interna'}
          </Button>
        </div>
        {open && (
          <nav className="border-t border-[#e4ebf3] px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-[#e7f4f8] font-medium text-[#1a5f7a]' : 'text-slate-600'}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
