export type UserRole = 'admin' | 'engineer' | 'analyst' | 'public';

export interface AuthUser {
  id: number;
  email: string;
  nome: string;
  role: UserRole;
}

export interface AppJwtPayload {
  sub: number;
  email: string;
  role: UserRole;
  type: 'access' | 'refresh';
}
