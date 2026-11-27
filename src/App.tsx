import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppShell } from '@/components';
import { AuthProvider, useAuth } from '@/hooks';
import {
  AiAgentsView,
  CatalogsView,
  DashboardView,
  ExercisesView,
  LoginView,
  RacesView,
  UsersView,
} from '@/views';

function AdminGuard({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-base text-sm text-text-muted">
        Verificando sesión de administrador...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginView />} />
          <Route
            element={
              <AdminGuard>
                <AppShell />
              </AdminGuard>
            }
          >
            <Route index element={<DashboardView />} />
            <Route path="/exercises" element={<ExercisesView />} />
            <Route path="/races" element={<RacesView />} />
            <Route path="/ai-agents" element={<AiAgentsView />} />
            <Route path="/users" element={<UsersView />} />
            <Route path="/catalogs" element={<CatalogsView />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
