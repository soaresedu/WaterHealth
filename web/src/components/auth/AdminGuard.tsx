import { Navigate, Outlet } from 'react-router-dom';
import { useHydroStore } from '../../mocks/store';

export function AdminGuard() {
  const session = useHydroStore((s) => s.session);
  if (!session) return <Navigate to="/entrar" replace />;
  return <Outlet />;
}
