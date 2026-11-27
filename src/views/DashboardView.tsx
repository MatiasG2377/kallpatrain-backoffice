import { AlertTriangle, Bot, Dumbbell, Flag, Users } from 'lucide-react';
import { Link } from 'react-router';
import { PageHeader, StatusBadge } from '@/components';
import { useAiAgents, useOverview } from '@/hooks';
import { TRIGGER_ACTION_LABELS } from '@/utils/labels';

export function DashboardView() {
  const { data: stats, isLoading, isError } = useOverview();
  const { data: agents = [] } = useAiAgents();

  const cards = [
    {
      label: 'Usuarios registrados',
      value: stats?.total_users ?? '—',
      detail: stats ? `${stats.active_users} activos · ${stats.onboarded_users} con onboarding` : '',
      icon: Users,
      to: '/users',
    },
    {
      label: 'Ejercicios activos',
      value: stats ? `${stats.active_exercises} / ${stats.total_exercises}` : '—',
      detail: 'Fuerza, running, RAMP y rehabilitación',
      icon: Dumbbell,
      to: '/exercises',
    },
    {
      label: 'Carreras próximas',
      value: stats?.upcoming_races_count ?? '—',
      detail: 'Eventos activos visibles para metas',
      icon: Flag,
      to: '/races',
    },
    {
      label: 'Agentes IA activos',
      value: stats?.active_ai_agents_count ?? '—',
      detail: 'Prompts versionados por acción del atleta',
      icon: Bot,
      to: '/ai-agents',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Centro de Operaciones"
        description="Estado en tiempo real de atletas, catálogos de entrenamiento, calendario de carreras y orquestación de agentes IA."
      />

      {isError ? (
        <div className="mb-6 rounded-xl border border-status-error/40 bg-status-error/10 p-4 text-sm text-status-error">
          No pudimos cargar el resumen en este momento. Intenta recargar la página en unos segundos.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, detail, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="group rounded-2xl border border-border-subtle bg-bg-card p-5 transition hover:border-magma/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
                {label}
              </span>
              <div className="rounded-lg bg-bg-elevated p-2 text-magma transition group-hover:bg-magma/15">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-text-primary">
              {isLoading ? '...' : value}
            </p>
            <p className="mt-1.5 text-xs text-text-muted">{detail}</p>
          </Link>
        ))}
      </div>

      {stats && stats.medical_alerts_users > 0 ? (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-status-warning/35 bg-status-warning/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-status-warning" />
            <div>
              <p className="text-sm font-semibold text-text-primary">
                {stats.medical_alerts_users} atleta(s) requieren autorización médica (PAR-Q)
              </p>
              <p className="text-xs text-text-secondary">
                Revisa su perfil antes de habilitar rutinas de alta intensidad o asigna reglas al agente de triaje.
              </p>
            </div>
          </div>
          <Link
            to="/users"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-status-warning/40 bg-bg-card px-3.5 py-2 text-xs font-semibold text-status-warning hover:bg-bg-elevated"
          >
            Revisar atletas
          </Link>
        </div>
      ) : null}

      <div className="mt-8 rounded-2xl border border-border-subtle bg-bg-card">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-text-primary">Agentes IA configurados</h2>
            <p className="text-xs text-text-muted">
              Plantillas por evento del atleta listas para conectar al motor de inferencia.
            </p>
          </div>
          <Link
            to="/ai-agents"
            className="rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary transition hover:border-magma/50 hover:text-text-primary"
          >
            Gestionar agentes
          </Link>
        </div>

        <div className="divide-y divide-border-subtle">
          {agents.length === 0 ? (
            <p className="px-5 py-6 text-sm text-text-muted">No hay agentes registrados todavía.</p>
          ) : (
            agents.map((agent) => (
              <div
                key={agent.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-text-primary">{agent.name}</p>
                    <span className="font-mono text-xs text-text-muted">v{agent.version}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-text-muted">{agent.role_description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge variant="info">
                    {TRIGGER_ACTION_LABELS[agent.trigger_action]}
                  </StatusBadge>
                  <StatusBadge variant="neutral">
                    <span className="font-mono">{agent.model_name}</span>
                  </StatusBadge>
                  <StatusBadge variant={agent.is_active ? 'success' : 'error'}>
                    {agent.is_active ? 'Activo' : 'Pausado'}
                  </StatusBadge>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
