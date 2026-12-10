import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from '@heroui/react';
import {
  LayoutDashboard,
  FlaskConical,
  Scale,
  MapPin,
  FileUp,
  History,
  Users,
  Menu,
  X,
  Droplets,
} from 'lucide-react';
import { currentUser, useHydroStore } from '../../mocks/store';

const groups = [
  {
    label: 'Supervisão',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/indicadores', label: 'Indicadores', icon: FlaskConical },
      { to: '/admin/regras', label: 'Regras de classificação', icon: Scale },
    ],
  },
  {
    label: 'Dados',
    items: [
      { to: '/admin/pontos', label: 'Pontos de coleta', icon: MapPin },
      { to: '/admin/importacao', label: 'Dados / Importação', icon: FileUp },
    ],
  },
  {
    label: 'Auditoria',
    items: [
      { to: '/admin/historico', label: 'Histórico', icon: History },
      { to: '/admin/usuarios', label: 'Usuários', icon: Users },
    ],
  },
];

const titles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/indicadores': 'Indicadores',
  '/admin/regras': 'Regras de classificação',
  '/admin/pontos': 'Pontos de coleta',
  '/admin/importacao': 'Importação',
  '/admin/historico': 'Histórico',
  '/admin/usuarios': 'Usuários',
};

export function AdminShell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useHydroStore((s) => s.logout);
  const user = useHydroStore((s) => currentUser(s));
  const title = titles[location.pathname] ?? 'Área interna';

  const nav = (
    <nav className="flex flex-1 flex-col gap-5 overflow-auto p-3">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{group.label}</p>
          <div className="flex flex-col gap-1">
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                title={label}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                    isActive ? 'bg-[#e7f4f8] font-medium text-[#1a5f7a]' : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#eef3f8] text-slate-800">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#e4ebf3] bg-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-[#eef2f6] px-4 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f4f8] text-[#1a5f7a]">
            <Droplets className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold leading-tight text-slate-900">HydroMetric</span>
            <span className="block text-[11px] text-slate-500">Área interna</span>
          </span>
        </div>
        {nav}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button className="absolute inset-0 bg-slate-900/30" aria-label="Fechar menu" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-72 flex-col bg-white shadow-lg">
            <div className="flex items-center justify-between border-b px-4 py-4">
              <span className="font-semibold text-[#1a5f7a]">HydroMetric</span>
              <Button isIconOnly variant="light" onPress={() => setOpen(false)} aria-label="Fechar">
                <X className="h-4 w-4" />
              </Button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-[#e4ebf3] bg-white px-4 py-3">
          <Button isIconOnly variant="light" className="md:hidden" onPress={() => setOpen(true)} aria-label="Menu">
            <Menu className="h-5 w-5" />
          </Button>
          <p className="min-w-0 flex-1 truncate text-sm text-slate-500">
            Área interna <span className="px-1 text-slate-300">/</span>
            <span className="font-medium text-slate-800">{title}</span>
          </p>
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <button className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-slate-50">
                <Avatar name={user?.nome ?? 'U'} size="sm" className="bg-[#1a5f7a] text-white" />
                <span className="hidden text-left sm:block">
                  <span className="block text-sm font-medium">{user?.nome}</span>
                  <span className="block text-xs text-slate-500">{user?.perfil}</span>
                </span>
              </button>
            </DropdownTrigger>
            <DropdownMenu aria-label="Usuário">
              <DropdownItem key="public" onPress={() => navigate('/')}>
                Ir para o observatório
              </DropdownItem>
              <DropdownItem
                key="sair"
                color="danger"
                onPress={() => {
                  logout();
                  navigate('/entrar');
                }}
              >
                Sair
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
