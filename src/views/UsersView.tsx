import { useState } from 'react';
import { AlertTriangle, Eye, Search, Shield } from 'lucide-react';
import { Modal, PageHeader, StatusBadge, WeekdayStrip } from '@/components';
import {
  useAuth,
  useToggleUserStatus,
  useUpdateUserRole,
  useUserDetail,
  useUsers,
} from '@/hooks';
import type { IAdminUserListItem, UserRole } from '@/types';

export function UsersView() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const { data: users = [], isLoading } = useUsers(search);
  const { data: detail, isLoading: detailLoading } = useUserDetail(selectedUserId);

  const toggleStatus = useToggleUserStatus();
  const updateRole = useUpdateUserRole();

  const handleToggleStatus = async (target: IAdminUserListItem) => {
    if (target.id === currentUser?.id && target.is_active) {
      window.alert('No puedes desactivar tu propia sesión de administrador.');
      return;
    }
    await toggleStatus.mutateAsync({
      userId: target.id,
      isActive: !target.is_active,
    });
  };

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    if (userId === currentUser?.id && nextRole !== 'admin') {
      window.alert('No puedes quitarte el rol admin a ti mismo desde esta vista.');
      return;
    }
    await updateRole.mutateAsync({ userId, role: nextRole });
  };

  return (
    <div>
      <PageHeader
        title="Atletas y Usuarios"
        description="Expediente deportivo, agenda semanal fuerza/running, alertas PAR-Q y control de roles."
      />

      <div className="mb-5 rounded-2xl border border-border-subtle bg-bg-card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="w-full rounded-xl border border-border-subtle py-2.5 pr-3.5 pl-10 text-sm text-text-primary outline-none focus:border-magma"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-bg-elevated/40 text-xs uppercase tracking-wider text-text-muted">
                <th className="px-5 py-3.5 font-medium">Usuario</th>
                <th className="px-4 py-3.5 font-medium">Rol</th>
                <th className="px-4 py-3.5 font-medium">Onboarding</th>
                <th className="px-4 py-3.5 font-medium">Seguridad PAR-Q</th>
                <th className="px-4 py-3.5 font-medium">Cuenta</th>
                <th className="px-5 py-3.5 text-right font-medium">Expediente</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-text-muted">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-text-muted">
                    No se encontraron usuarios.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="transition hover:bg-bg-elevated/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-text-primary">
                        {u.full_name || 'Sin nombre'}
                      </p>
                      <p className="font-mono text-xs text-text-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={u.role}
                        onChange={(e) => void handleRoleChange(u.id, e.target.value as UserRole)}
                        className="rounded-lg border border-border-subtle px-2.5 py-1 font-mono text-xs text-text-primary outline-none focus:border-magma"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      {u.onboarding_completed ? (
                        <StatusBadge variant="success">Completado</StatusBadge>
                      ) : (
                        <StatusBadge variant="neutral">Paso {u.onboarding_step}</StatusBadge>
                      )}
                      {u.primary_goal ? (
                        <p className="mt-1 font-mono text-[11px] text-text-muted">
                          {u.primary_goal}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      {u.medical_clearance_required ? (
                        <StatusBadge variant="warning">
                          <AlertTriangle className="h-3 w-3" />
                          Clearance médico
                        </StatusBadge>
                      ) : (
                        <StatusBadge variant="neutral">Sin alertas</StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(u)}
                        className="cursor-pointer"
                      >
                        <StatusBadge variant={u.is_active ? 'success' : 'error'}>
                          {u.is_active ? 'Activa' : 'Suspendida'}
                        </StatusBadge>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedUserId(u.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-text-secondary transition hover:border-magma/50 hover:text-text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Ver ficha
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedUserId)}
        onClose={() => setSelectedUserId(null)}
        title={detail?.user.full_name || detail?.user.email || 'Expediente de atleta'}
        subtitle={detail?.user.email}
      >
        {detailLoading || !detail ? (
          <p className="py-6 text-center text-sm text-text-muted">Cargando expediente...</p>
        ) : (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge variant={detail.user.role === 'admin' ? 'magma' : 'neutral'}>
                <Shield className="h-3 w-3" />
                {detail.user.role.toUpperCase()}
              </StatusBadge>
              <StatusBadge variant={detail.user.is_active ? 'success' : 'error'}>
                {detail.user.is_active ? 'Cuenta activa' : 'Suspendida'}
              </StatusBadge>
              <StatusBadge variant="info">
                Limitaciones activas: {detail.active_limitations_count}
              </StatusBadge>
              <StatusBadge variant="neutral">Métricas: {detail.metrics_count}</StatusBadge>
            </div>

            {detail.profile?.medical_clearance_required ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-status-warning/40 bg-status-warning/10 p-3 text-xs text-status-warning">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Este atleta marcó una alerta en el cuestionario PAR-Q y requiere clearance médico antes de alta intensidad.
                </span>
              </div>
            ) : null}

            {detail.profile ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-border-subtle bg-bg-base p-4">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-text-secondary">
                      Distribución semanal
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-text-muted">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-magma" /> Fuerza
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-status-info" /> Running
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-amber-fire" /> Doble
                      </span>
                    </div>
                  </div>
                  <WeekdayStrip
                    strengthDays={detail.profile.strength_weekdays}
                    runningDays={detail.profile.running_weekdays}
                  />
                </div>

                <div className="grid gap-3 rounded-xl border border-border-subtle bg-bg-base p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-text-muted">Objetivo principal</p>
                    <p className="font-mono text-xs text-text-primary">
                      {detail.profile.primary_goal ?? 'No definido'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Tono de coaching</p>
                    <p className="font-mono text-xs text-text-primary">
                      {detail.profile.coaching_tone ?? 'No definido'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Sueño promedio / Altitud</p>
                    <p className="tabular-nums font-mono text-xs text-text-secondary">
                      {detail.profile.avg_sleep_hours ?? '—'} h ·{' '}
                      {detail.profile.city_altitude_meters ?? 0} msnm
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Experiencia</p>
                    <p className="tabular-nums font-mono text-xs text-text-secondary">
                      {detail.profile.years_training ?? '—'} años entrenando
                    </p>
                  </div>
                  {detail.profile.training_why ? (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-text-muted">¿Por qué entrena?</p>
                      <p className="mt-0.5 text-xs text-text-primary">
                        {detail.profile.training_why}
                      </p>
                    </div>
                  ) : null}
                  {detail.profile.notes_for_ai ? (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-text-muted">Notas para la IA</p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {detail.profile.notes_for_ai}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-border-subtle bg-bg-base p-4 text-xs text-text-muted">
                Este usuario aún no ha iniciado su perfil deportivo.
              </p>
            )}

            <div>
              <p className="mb-2 text-xs font-medium text-text-secondary">Equipo disponible</p>
              {detail.equipment_names.length === 0 ? (
                <p className="text-xs text-text-muted">Sin equipo registrado.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {detail.equipment_names.map((name) => (
                    <StatusBadge key={name} variant="info">
                      {name}
                    </StatusBadge>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
