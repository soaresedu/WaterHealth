import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PublicShell } from '../components/layout/PublicShell';
import { AdminShell } from '../components/layout/AdminShell';
import { AdminGuard } from '../components/auth/AdminGuard';
import { EnterPage } from '../features/auth/EnterPage';
import { PublicDashboardPage } from '../features/public/PublicDashboardPage';
import { MapExplorerPage } from '../features/map/MapExplorerPage';
import { PointDetailPage } from '../features/point/PointDetailPage';
import { AnalysesPage } from '../features/analyses/AnalysesPage';
import { AdminDashboardPage } from '../features/admin/AdminDashboardPage';
import { IndicatorsPage } from '../features/admin/IndicatorsPage';
import { RulesPage } from '../features/admin/RulesPage';
import { PointsAdminPage } from '../features/admin/PointsAdminPage';
import { ImportPage } from '../features/admin/ImportPage';
import { HistoryPage } from '../features/admin/HistoryPage';
import { UsersPage } from '../features/admin/UsersPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<EnterPage />} />
        <Route element={<PublicShell />}>
          <Route index element={<PublicDashboardPage />} />
          <Route path="mapa" element={<MapExplorerPage />} />
          <Route path="pontos/:id" element={<PointDetailPage />} />
          <Route path="analises" element={<AnalysesPage />} />
        </Route>
        <Route element={<AdminGuard />}>
          <Route path="admin" element={<AdminShell />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="indicadores" element={<IndicatorsPage />} />
            <Route path="regras" element={<RulesPage />} />
            <Route path="pontos" element={<PointsAdminPage />} />
            <Route path="importacao" element={<ImportPage />} />
            <Route path="historico" element={<HistoryPage />} />
            <Route path="usuarios" element={<UsersPage />} />
          </Route>
        </Route>
        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        <Route path="/compare" element={<Navigate to="/analises" replace />} />
        <Route path="/locais/*" element={<Navigate to="/mapa" replace />} />
        <Route path="/upload" element={<Navigate to="/admin/importacao" replace />} />
        <Route path="/public" element={<Navigate to="/" replace />} />
        <Route path="/sensors" element={<Navigate to="/" replace />} />
        <Route path="/reports" element={<Navigate to="/analises" replace />} />
        <Route path="/map" element={<Navigate to="/mapa" replace />} />
        <Route path="/login" element={<Navigate to="/entrar" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
