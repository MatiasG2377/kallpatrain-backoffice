import { useEffect, useState } from 'react';
import {
  Bot,
  Command,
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
import { CommandPalette } from './CommandPalette';
import { StatusBadge } from './StatusBadge';

const NAV_ITEMS = [
  { to: '/', label: 'Pulso', icon: LayoutDashboard, end: true },
  { to: '/exercises', label: 'Ejercicios', icon: Dumbbell, end: false },
  { to: '/races', label: 'Carreras', icon: Flag, end: false },
  { to: '/ai-agents', label: 'Agentes IA', icon: Bot, end: false },
  { to: '/users', label: 'Atletas', icon: Users, end: false },
  { to: '/catalogs', label: 'Catálogos', icon: Tags, end: false },
] as const;

export function AppShell() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-bg-sidebar px-4 py-5">
      <div>
        <div className="mb-6 flex items-center justify-between px-1.5">
          <div className="flex items-center gap-3">
            <img src="/isotipo-magma.svg" alt="KallpaTrain" className="h-9 w-9 rounded-xl" />
            <div>
              <p className="font-display text-base font-bold leading-none text-text-primary">
                KallpaTrain
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-magma-soft">
                Performance Lab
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

        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setPaletteOpen(true);
          }}
          className="mb-5 flex w-full items-center justify-between rounded-xl border border-border-subtle bg-bg-input px-3 py-2 text-xs text-text-muted transition hover:border-border-strong hover:text-text-secondary"
        >
          <span className="flex items-center gap-2">
            <Command className="h-3.5 w-3.5 text-magma-soft" />
            Salto rápido...
          </span>
          <kbd className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px]">
            Ctrl K
          </kbd>
        </button>

        <p className="mb-2 px-2 font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
          Consola
        </p>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-bg-elevated text-text-primary'
                    : 'text-text-muted hover:bg-bg-card hover:text-text-secondary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <span className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-magma" />
                  ) : null}
                  <Icon
                    className={`h-4 w-4 ${
                      isActive
                        ? 'text-magma'
                        : 'text-text-muted group-hover:text-text-secondary'
                    }`}
                  />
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
          <p className="mt-1 truncate font-mono text-[11px] text-text-muted">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-bg-card px-3 py-2 text-xs font-semibold text-text-secondary transition hover:border-status-error/40 hover:bg-status-error/10 hover:text-status-error"
        >
          <LogOut className="h-3.5 w-3.5" />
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
          <div className="w-72 border-r border-border-subtle bg-bg-sidebar">{sidebarContent}</div>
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
            <span className="font-display text-sm font-bold">KallpaTrain Lab</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="rounded-lg border border-border-subtle p-1.5 text-text-secondary"
              aria-label="Salto rápido"
            >
              <Command className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-border-subtle p-1.5 text-text-secondary"
              aria-label="Abrir navegación"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>

      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
