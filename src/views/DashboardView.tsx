import { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Calendar,
  Dumbbell,
  Film,
  Flag,
  Mountain,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';
import { PageHeader, StatusBadge } from '@/components';
import { useAiAgents, useExercises, useOverview, useRaces } from '@/hooks';
import type { ExerciseCategory } from '@/types';
import { EXERCISE_CATEGORY_LABELS, TRIGGER_ACTION_LABELS } from '@/utils/labels';

const PILLARS: ExerciseCategory[] = ['strength', 'running', 'ramp', 'rehab', 'core'];

export function DashboardView() {
  const { data: stats, isLoading, isError } = useOverview();
  const { data: exercises = [] } = useExercises({ active_only: false });
  const { data: races = [] } = useRaces(true);
  const { data: agents = [] } = useAiAgents();

  const pillarStats = useMemo(() => {
    const counts = new Map<ExerciseCategory, number>();
    for (const p of PILLARS) counts.set(p, 0);
    let withWebp = 0;
    let activeCount = 0;
    for (const ex of exercises) {
      if (ex.is_active) activeCount += 1;
      if (ex.media_path) withWebp += 1;
      counts.set(ex.category, (counts.get(ex.category) ?? 0) + 1);
    }
    return { counts, withWebp, activeCount, total: exercises.length };
  }, [exercises]);

  const nextRace = useMemo(() => {
    const dated = races
      .filter((r) => Boolean(r.race_date))
      .sort((a, b) => (a.race_date ?? '').localeCompare(b.race_date ?? ''));
    return dated[0] ?? races[0] ?? null;
  }, [races]);

  const daysUntilNextRace = useMemo(() => {
    if (!nextRace?.race_date) return null;
    const diff = new Date(nextRace.race_date).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [nextRace]);

  const onboardRate =
    stats && stats.total_users > 0
      ? Math.round((stats.onboarded_users / stats.total_users) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pulso del Sistema"
        description="Telemetría de atletas, cobertura biomecánica de ejercicios y estado del orquestador de IA."
        actions={
          <div className="flex items-center gap-2">
            <Link
              to="/exercises"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-card px-3.5 py-2 text-xs font-semibold text-text-secondary transition hover:border-border-strong hover:text-text-primary"
            >
              <Dumbbell className="h-3.5 w-3.5 text-magma-soft" />
              Cargar ejercicios
            </Link>
            <Link
              to="/ai-agents"
              className="inline-flex items-center gap-1.5 rounded-xl bg-magma px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-magma-hover"
            >
              <Bot className="h-3.5 w-3.5" />
              Probar Agentes IA
            </Link>
          </div>
        }
      />

      {isError ? (
        <div className="rounded-xl border border-status-error/40 bg-status-error/10 p-4 text-sm text-status-error">
          No pudimos cargar el resumen en este momento. Intenta recargar la página en unos segundos.
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="track-grid-bg flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-card p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-magma-soft">
                <Activity className="h-3.5 w-3.5" />
                Cobertura de Catálogo Híbrido
              </span>
              <Link
                to="/exercises"
                className="inline-flex items-center gap-1 text-xs font-medium text-text-muted hover:text-text-primary"
              >
                Abrir Lab
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="tabular-nums font-display text-4xl font-bold text-text-primary">
                  {isLoading ? '—' : stats?.active_exercises ?? pillarStats.activeCount}
                  <span className="ml-2 text-lg font-medium text-text-muted">
                    / {stats?.total_exercises ?? pillarStats.total} activos
                  </span>
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Ejercicios listos para prescripción de microciclos y triaje articular.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-elevated px-3 py-2">
                <Film className="h-4 w-4 text-amber-fire" />
                <div>
                  <p className="tabular-nums font-mono text-xs font-semibold text-text-primary">
                    {pillarStats.withWebp} / {pillarStats.total}
                  </p>
                  <p className="text-[10px] text-text-muted">con clip WebP</p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              {PILLARS.map((pillar) => {
                const count = pillarStats.counts.get(pillar) ?? 0;
                const pct =
                  pillarStats.total > 0 ? Math.round((count / pillarStats.total) * 100) : 0;
                return (
                  <div key={pillar} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <span className="col-span-4 truncate font-medium text-text-secondary sm:col-span-3">
                      {EXERCISE_CATEGORY_LABELS[pillar]}
                    </span>
                    <div className="col-span-6 h-2 overflow-hidden rounded-full bg-white/6 sm:col-span-7">
                      <div
                        className="h-full rounded-full bg-magma transition-all duration-300"
                        style={{ width: `${Math.max(pct, count > 0 ? 8 : 0)}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right tabular-nums font-mono text-text-muted">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                Comunidad y Seguridad
              </span>
              <Users className="h-4 w-4 text-magma-soft" />
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <p className="tabular-nums font-display text-3xl font-bold text-text-primary">
                {isLoading ? '—' : stats?.total_users ?? 0}
                <span className="ml-2 text-sm font-normal text-text-muted">cuentas</span>
              </p>
              <span className="tabular-nums font-mono text-xs font-semibold text-status-success">
                {onboardRate}% onboarding
              </span>
            </div>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-status-success"
                style={{ width: `${onboardRate}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
              <span>{stats?.active_users ?? 0} activas</span>
              {stats && stats.medical_alerts_users > 0 ? (
                <Link
                  to="/users"
                  className="inline-flex items-center gap-1.5 rounded-full border border-status-warning/40 bg-status-warning/10 px-2.5 py-0.5 font-medium text-status-warning hover:bg-status-warning/20"
                >
                  <AlertTriangle className="h-3 w-3" />
                  {stats.medical_alerts_users} alerta(s) PAR-Q
                </Link>
              ) : (
                <StatusBadge variant="success">Sin alertas PAR-Q</StatusBadge>
              )}
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between rounded-2xl border border-border-subtle bg-bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                Próximo Hito de Temporada
              </span>
              <Flag className="h-4 w-4 text-amber-fire" />
            </div>

            {nextRace ? (
              <div className="mt-3">
                <div className="flex items-center gap-2">
                  <StatusBadge variant="magma">{nextRace.distance.toUpperCase()}</StatusBadge>
                  {daysUntilNextRace !== null ? (
                    <span className="tabular-nums font-mono text-xs font-semibold text-amber-fire">
                      En {daysUntilNextRace} días
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-2 text-base font-bold text-text-primary">{nextRace.name}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {nextRace.race_date || 'Fecha por confirmar'}
                  </span>
                  {nextRace.altitude_meters !== null ? (
                    <span className="inline-flex items-center gap-1 tabular-nums font-mono">
                      <Mountain className="h-3.5 w-3.5 text-amber-fire" />
                      {nextRace.altitude_meters} msnm
                    </span>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-text-muted">Sin carreras activas programadas.</p>
            )}

            <Link
              to="/races"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-magma-soft hover:underline"
            >
              Gestionar {stats?.upcoming_races_count ?? races.length} carrera(s)
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-border-subtle bg-bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-text-primary">
              Pipeline de Agentes IA
            </h2>
            <p className="text-xs text-text-muted">
              Cada evento del atleta dispara un agente versionado con reglas clínicas deterministas.
            </p>
          </div>
          <Link
            to="/ai-agents"
            className="rounded-xl border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs font-semibold text-text-secondary transition hover:border-magma/50 hover:text-text-primary"
          >
            Abrir Estudio IA
          </Link>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
          {agents.map((agent) => (
            <Link
              key={agent.id}
              to="/ai-agents"
              className="group flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-base p-4 transition hover:border-magma/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums font-mono text-[11px] text-magma-soft">
                    v{agent.version}
                  </span>
                  <StatusBadge variant={agent.is_active ? 'success' : 'error'}>
                    {agent.is_active ? 'Activo' : 'Pausado'}
                  </StatusBadge>
                </div>
                <p className="mt-2 font-semibold text-text-primary group-hover:text-magma-soft">
                  {agent.name}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-text-muted">
                  {agent.role_description}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-1.5 border-t border-border-subtle pt-3">
                <span className="text-[11px] text-text-secondary">
                  {TRIGGER_ACTION_LABELS[agent.trigger_action]}
                </span>
                <span className="font-mono text-[10px] text-text-muted">{agent.model_name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
