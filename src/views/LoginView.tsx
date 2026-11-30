import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { Navigate } from 'react-router';
import { useAuth } from '@/hooks';

export function LoginView() {
  const { user, isLoading, error, login, clearError } = useAuth();
  const [email, setEmail] = useState('matiasg002@outlook.com');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user && user.role === 'admin') {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch {
      // El estado error se gestiona en AuthProvider
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="track-grid-bg flex min-h-screen items-center justify-center bg-bg-base px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
        <div className="h-1 w-full bg-magma" />
        <div className="p-8">
          <div className="mb-7 flex items-center gap-3.5">
            <img src="/isotipo-magma.svg" alt="KallpaTrain" className="h-11 w-11 rounded-xl" />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-text-primary">
                KallpaTrain Lab
              </h1>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-magma-soft">
                Backoffice · Fuerza & Running
              </p>
            </div>
          </div>

          {error ? (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-status-error/40 bg-status-error/10 p-3.5 text-sm text-status-error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-text-secondary"
              >
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  clearError();
                  setEmail(e.target.value);
                }}
                placeholder="tu-correo@ejemplo.com"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium text-text-secondary"
              >
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  clearError();
                  setPassword(e.target.value);
                }}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || isLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-magma px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-magma-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'Verificando acceso...' : 'Ingresar al Backoffice'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2.5 text-xs text-text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-magma-soft" />
            <span>Acceso restringido para administradores del equipo KallpaTrain.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
