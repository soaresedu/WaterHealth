import { Outlet } from 'react-router-dom';
import { SideNav } from './SideNav';

export function AppShell() {
  return (
    <div className="flex min-h-screen bg-[var(--color-bg)]">
      <SideNav />
      <main className="min-h-screen flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
