import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, type UserRole } from '../../lib/auth';
import { ptBR } from '../../i18n/pt-BR';

export function ProtectedRoute({ roles }: { roles?: UserRole[] }) {
  const { user, loading, hasRole } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--color-muted)]">
        {ptBR.comum.carregando}
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !hasRole(...roles)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

