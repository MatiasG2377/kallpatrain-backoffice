import { useState } from 'react';
import {
  Bot,
  Dumbbell,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useAuth } from '@/hooks';
import { StatusBadge } from './StatusBadge';

const NAV_ITEMS = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/exercises', label: 'Ejercicios', icon: Dumbbell, end: false },
  { to: '/races', label: 'Carreras', icon: Flag, end: false },
  { to: '/ai-agents', label: 'Agentes IA', icon: Bot, end: false },
  { to: '/users', label: 'Usuarios', icon: Users, end: false },
  { to: '/catalogs', label: 'Catálogos', icon: Tags, end: false },
] as const;

export function AppShell() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-bg-sidebar px-4 py-5">
      <div>
        <div className="mb-7 flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <img src="/isotipo-magma.svg" alt="KallpaTrain" className="h-9 w-9 rounded-lg" />
            <div>
              <p className="font-display text-base font-bold leading-none text-text-primary">
                KallpaTrain
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-magma-soft">
                Backoffice
              </p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-elevated lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar navegación"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border border-magma/35 bg-magma/12 text-text-primary'
                    : 'border border-transparent text-text-muted hover:bg-bg-elevated hover:text-text-secondary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4 w-4 ${isActive ? 'text-magma' : 'text-text-muted'}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-border-subtle pt-4">
        <div className="mb-3 rounded-xl border border-border-subtle bg-bg-card p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-text-primary">
              {user?.full_name || 'Administrador'}
            </p>
            <StatusBadge variant="magma">ADMIN</StatusBadge>
          </div>
          <p className="mt-1 truncate font-mono text-xs text-text-muted">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-3 py-2 text-sm font-medium text-text-secondary transition hover:border-status-error/40 hover:bg-status-error/10 hover:text-status-error"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg-base text-text-primary">
      <aside className="hidden w-64 shrink-0 border-r border-border-subtle lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-68 border-r border-border-subtle bg-bg-sidebar">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border-subtle bg-bg-sidebar px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <img src="/isotipo-magma.svg" alt="KallpaTrain" className="h-7 w-7 rounded-md" />
            <span className="font-display text-sm font-bold">KallpaTrain Backoffice</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg border border-border-subtle p-1.5 text-text-secondary"
            aria-label="Abrir navegación"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
