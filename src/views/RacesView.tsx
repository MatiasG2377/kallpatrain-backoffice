import { useState, type FormEvent } from 'react';
import { Calendar, ExternalLink, MapPin, Mountain, Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal, PageHeader, StatusBadge } from '@/components';
import { useCreateRace, useDeleteRace, useRaces, useUpdateRace } from '@/hooks';
import type { IUpcomingRace, RaceDistance } from '@/types';
import { RACE_DISTANCE_LABELS, slugify } from '@/utils/labels';

interface IRaceFormState {
  slug: string;
  name: string;
  city: string;
  country: string;
  altitude_meters: string;
  distance: RaceDistance;
  race_date: string;
  registration_url: string;
  description: string;
  is_active: boolean;
}

const EMPTY_RACE_FORM: IRaceFormState = {
  slug: '',
  name: '',
  city: '',
  country: 'Perú',
  altitude_meters: '',
  distance: '21k',
  race_date: '',
  registration_url: '',
  description: '',
  is_active: true,
};

function computeDaysUntil(raceDate: string | null): number | null {
  if (!raceDate) return null;
  const diff = new Date(raceDate).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function RacesView() {
  const { data: races = [], isLoading } = useRaces(false);
  const createRace = useCreateRace();
  const updateRace = useUpdateRace();
  const deleteRace = useDeleteRace();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRace, setEditingRace] = useState<IUpcomingRace | null>(null);
  const [form, setForm] = useState<IRaceFormState>(EMPTY_RACE_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingRace(null);
    setForm(EMPTY_RACE_FORM);
    setSlugTouched(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (race: IUpcomingRace) => {
    setEditingRace(race);
    setForm({
      slug: race.slug,
      name: race.name,
      city: race.city ?? '',
      country: race.country ?? '',
      altitude_meters: race.altitude_meters !== null ? String(race.altitude_meters) : '',
      distance: race.distance,
      race_date: race.race_date ?? '',
      registration_url: race.registration_url ?? '',
      description: race.description ?? '',
      is_active: race.is_active,
    });
    setSlugTouched(true);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const parsedAltitude = form.altitude_meters.trim()
      ? Number.parseInt(form.altitude_meters.trim(), 10)
      : null;

    try {
      if (editingRace) {
        await updateRace.mutateAsync({
          id: editingRace.id,
          payload: {
            name: form.name.trim(),
            city: form.city.trim() || null,
            country: form.country.trim() || null,
            altitude_meters: Number.isNaN(parsedAltitude) ? null : parsedAltitude,
            distance: form.distance,
            race_date: form.race_date || null,
            registration_url: form.registration_url.trim() || null,
            description: form.description.trim() || null,
            is_active: form.is_active,
          },
        });
      } else {
        await createRace.mutateAsync({
          slug: form.slug.trim(),
          name: form.name.trim(),
          city: form.city.trim() || null,
          country: form.country.trim() || null,
          altitude_meters: Number.isNaN(parsedAltitude) ? null : parsedAltitude,
          distance: form.distance,
          race_date: form.race_date || null,
          registration_url: form.registration_url.trim() || null,
          description: form.description.trim() || null,
          is_active: form.is_active,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo guardar la carrera.');
    }
  };

  const handleToggleActive = async (race: IUpcomingRace) => {
    await updateRace.mutateAsync({
      id: race.id,
      payload: { is_active: !race.is_active },
    });
  };

  const handleDelete = async (race: IUpcomingRace) => {
    if (!window.confirm(`¿Eliminar la carrera "${race.name}"?`)) return;
    await deleteRace.mutateAsync(race.id);
  };

  return (
    <div>
      <PageHeader
        title="Calendario de Carreras"
        description="Eventos oficiales de temporada con altitud en msnm y cuenta regresiva para periodización IA."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-magma px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-magma-hover"
          >
            <Plus className="h-4 w-4" />
            Nueva carrera
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {isLoading ? (
          <p className="text-sm text-text-muted">Cargando carreras...</p>
        ) : races.length === 0 ? (
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-6 text-sm text-text-muted">
            No hay carreras cargadas todavía.
          </div>
        ) : (
          races.map((race) => {
            const daysUntil = computeDaysUntil(race.race_date);
            const altitude = race.altitude_meters ?? 0;
            const altitudePct = Math.min(100, Math.max(4, Math.round((altitude / 4000) * 100)));
            const isHighAltitude = altitude >= 2000;

            return (
              <div
                key={race.id}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-card p-5 transition hover:border-border-strong"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge variant="magma">
                          {RACE_DISTANCE_LABELS[race.distance]}
                        </StatusBadge>
                        {daysUntil !== null && daysUntil >= 0 ? (
                          <StatusBadge variant="info">
                            <span className="tabular-nums font-mono">En {daysUntil} días</span>
                          </StatusBadge>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(race)}
                          className="cursor-pointer"
                        >
                          <StatusBadge variant={race.is_active ? 'success' : 'error'}>
                            {race.is_active ? 'Activa' : 'Oculta'}
                          </StatusBadge>
                        </button>
                      </div>
                      <h3 className="mt-2.5 text-lg font-bold text-text-primary">{race.name}</h3>
                      <p className="font-mono text-xs text-text-muted">{race.slug}</p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(race)}
                        className="rounded-lg border border-border-subtle p-1.5 text-text-secondary hover:border-magma/50 hover:text-text-primary"
                        title="Editar carrera"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(race)}
                        className="rounded-lg border border-border-subtle p-1.5 text-text-muted hover:border-status-error/50 hover:text-status-error"
                        title="Eliminar carrera"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {race.description ? (
                    <p className="mt-3 text-sm text-text-secondary">{race.description}</p>
                  ) : null}

                  {race.altitude_meters !== null ? (
                    <div className="mt-4 rounded-xl border border-border-subtle bg-bg-base p-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-text-muted">
                          <Mountain
                            className={`h-3.5 w-3.5 ${
                              isHighAltitude ? 'text-amber-fire' : 'text-text-secondary'
                            }`}
                          />
                          {isHighAltitude ? 'Zona de altura / hipoxia' : 'Altitud moderada / nivel del mar'}
                        </span>
                        <span className="tabular-nums font-mono font-semibold text-text-primary">
                          {race.altitude_meters} msnm
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
                        <div
                          className={`h-full rounded-full ${
                            isHighAltitude ? 'bg-amber-fire' : 'bg-status-info'
                          }`}
                          style={{ width: `${altitudePct}%` }}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3.5 text-xs text-text-muted">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-magma-soft" />
                      {[race.city, race.country].filter(Boolean).join(', ') || 'Por definir'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-magma-soft" />
                      {race.race_date || 'Fecha por confirmar'}
                    </span>
                  </div>

                  {race.registration_url ? (
                    <a
                      href={race.registration_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-magma-soft hover:underline"
                    >
                      Inscripción
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRace ? 'Editar carrera' : 'Nueva carrera próxima'}
        subtitle="Esta carrera quedará disponible como referencia para planes y metas A/B/C."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError ? (
            <div className="rounded-xl border border-status-error/40 bg-status-error/10 p-3 text-sm text-status-error">
              {formError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Nombre del evento *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => {
                  const nextName = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: nextName,
                    slug: slugTouched || editingRace ? prev.slug : slugify(nextName),
                  }));
                }}
                placeholder="Media Maratón Lima 21K"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Slug único *
              </label>
              <input
                type="text"
                required
                disabled={Boolean(editingRace)}
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="lima-21k-2027"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Distancia
              </label>
              <select
                value={form.distance}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, distance: e.target.value as RaceDistance }))
                }
                className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(RACE_DISTANCE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">Fecha</label>
              <input
                type="date"
                value={form.race_date}
                onChange={(e) => setForm((prev) => ({ ...prev, race_date: e.target.value }))}
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Altitud (msnm)
              </label>
              <input
                type="number"
                min={-500}
                max={6000}
                value={form.altitude_meters}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, altitude_meters: e.target.value }))
                }
                placeholder="150"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">Ciudad</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                placeholder="Lima"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">País</label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm((prev) => ({ ...prev, country: e.target.value }))}
                placeholder="Perú"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              URL oficial de inscripción
            </label>
            <input
              type="url"
              value={form.registration_url}
              onChange={(e) => setForm((prev) => ({ ...prev, registration_url: e.target.value }))}
              placeholder="https://..."
              className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Notas de altimetría o perfil del recorrido
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Circuito rápido al nivel del mar o ruta con desnivel..."
              className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
              className="h-4 w-4 accent-magma"
            />
            Carrera visible para los atletas
          </label>

          <div className="flex justify-end gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-medium text-text-secondary hover:bg-bg-elevated"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createRace.isPending || updateRace.isPending}
              className="rounded-xl bg-magma px-5 py-2 text-sm font-semibold text-white transition hover:bg-magma-hover disabled:opacity-60"
            >
              {editingRace ? 'Guardar cambios' : 'Crear carrera'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
