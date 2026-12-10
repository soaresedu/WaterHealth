import { NavLink } from 'react-router-dom';
import { Button, Divider, Avatar } from '@heroui/react';
import {
  MapPin,
  BarChart3,
  GitCompare,
  CloudUpload,
  HelpCircle,
  LifeBuoy,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { ptBR } from '../../i18n/pt-BR';

const items = [
  { to: '/', label: ptBR.nav.inicio, icon: MapPin, end: true },
  { to: '/dashboard', label: ptBR.nav.analises, icon: BarChart3 },
  { to: '/compare', label: ptBR.nav.comparativo, icon: GitCompare },
  { to: '/upload', label: ptBR.nav.envioDados, icon: CloudUpload, roles: ['admin'] as const },
];

export function SideNav() {
  const { user, logout, hasRole } = useAuth();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-default-200 bg-background">
      <div className="border-b border-default-200 px-4 py-5">
        <p className="text-xl font-bold text-primary">HydroMetric</p>
        <p className="mt-1 text-xs text-default-500">{ptBR.nav.sidebarSub}</p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {items
          .filter((item) => !('roles' in item) || hasRole(...(item.roles ?? [])))
          .map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-primary-50 font-medium text-primary'
                    : 'text-default-600 hover:bg-default-100'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
      </nav>

      <div className="border-t border-default-200 p-4">
        <div className="mb-3 flex items-center gap-3">
          <Avatar
            name={user?.nome ?? 'U'}
            size="sm"
            classNames={{ base: 'bg-primary text-white' }}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.nome ?? 'Usuário'}</p>
            <p className="truncate text-xs text-default-500">{user?.email}</p>
          </div>
        </div>
        <Button
          size="sm"
          variant="flat"
          className="mb-3 w-full"
          onPress={() => void logout()}
        >
          {ptBR.comum.sair}
        </Button>
        <Divider className="mb-2" />
        <a href="#" className="flex items-center gap-2 px-1 py-1 text-xs text-default-500">
          <HelpCircle className="h-4 w-4" /> {ptBR.nav.ajuda}
        </a>
        <a href="#" className="flex items-center gap-2 px-1 py-1 text-xs text-default-500">
          <LifeBuoy className="h-4 w-4" /> {ptBR.nav.suporte}
        </a>
      </div>
    </aside>
  );
}
