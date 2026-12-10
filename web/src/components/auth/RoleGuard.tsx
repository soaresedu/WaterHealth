import { Navigate } from 'react-router-dom';
import { useAuth, type UserRole } from '../../lib/auth';
import type { ReactNode } from 'react';

export function RoleGuard({
  roles,
  children,
}: {
  roles: UserRole[];
  children: ReactNode;
}) {
  const { user, hasRole } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!hasRole(...roles)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
