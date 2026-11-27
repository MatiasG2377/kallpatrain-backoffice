import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Modal, PageHeader, StatusBadge } from '@/components';
import {
  useCreateExercise,
  useDeleteExercise,
  useEquipmentCatalog,
  useExercises,
  useInjuriesCatalog,
  useUpdateExercise,
} from '@/hooks';
import type {
  ExerciseCategory,
  ExperienceLevel,
  IExercise,
  MovementPattern,
} from '@/types';
import {
  EXERCISE_CATEGORY_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  MOVEMENT_PATTERN_LABELS,
  slugify,
} from '@/utils/labels';

interface IExerciseFormState {
  slug: string;
  name: string;
  description: string;
  category: ExerciseCategory;
  movement_pattern: MovementPattern;
  difficulty: ExperienceLevel;
  primary_muscles_text: string;
  equipment_ids: number[];
  contraindicated_injury_ids: number[];
  cues: string;
  video_url: string;
  is_active: boolean;
}

const EMPTY_FORM: IExerciseFormState = {
  slug: '',
  name: '',
  description: '',
  category: 'strength',
  movement_pattern: 'squat',
  difficulty: 'beginner',
  primary_muscles_text: '',
  equipment_ids: [],
  contraindicated_injury_ids: [],
  cues: '',
  video_url: '',
  is_active: true,
};

export function ExercisesView() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ExerciseCategory | ''>('');
  const [difficultyFilter, setDifficultyFilter] = useState<ExperienceLevel | ''>('');

  const { data: exercises = [], isLoading } = useExercises({
    search,
    category: categoryFilter,
    difficulty: difficultyFilter,
    active_only: false,
  });
  const { data: equipmentCatalog = [] } = useEquipmentCatalog();
  const { data: injuryCatalog = [] } = useInjuriesCatalog();

  const createExercise = useCreateExercise();
  const updateExercise = useUpdateExercise();
  const deleteExercise = useDeleteExercise();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<IExercise | null>(null);
  const [form, setForm] = useState<IExerciseFormState>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const equipmentNameById = useMemo(
    () => new Map(equipmentCatalog.map((item) => [item.id, item.name])),
    [equipmentCatalog],
  );
  const injuryNameById = useMemo(
    () => new Map(injuryCatalog.map((item) => [item.id, item.name])),
    [injuryCatalog],
  );

  const openCreateModal = () => {
    setEditingExercise(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (exercise: IExercise) => {
    setEditingExercise(exercise);
    setForm({
      slug: exercise.slug,
      name: exercise.name,
      description: exercise.description ?? '',
      category: exercise.category,
      movement_pattern: exercise.movement_pattern,
      difficulty: exercise.difficulty,
      primary_muscles_text: exercise.primary_muscles.join(', '),
      equipment_ids: exercise.equipment_ids,
      contraindicated_injury_ids: exercise.contraindicated_injury_ids,
      cues: exercise.cues ?? '',
      video_url: exercise.video_url ?? '',
      is_active: exercise.is_active,
    });
    setSlugTouched(true);
    setFormError(null);
    setModalOpen(true);
  };

  const toggleIdSelection = (field: 'equipment_ids' | 'contraindicated_injury_ids', id: number) => {
    setForm((prev) => {
      const exists = prev[field].includes(id);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((item) => item !== id) : [...prev[field], id],
      };
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const primaryMuscles = form.primary_muscles_text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingExercise) {
        await updateExercise.mutateAsync({
          id: editingExercise.id,
          payload: {
            name: form.name.trim(),
            description: form.description.trim() || null,
            category: form.category,
            movement_pattern: form.movement_pattern,
            difficulty: form.difficulty,
            primary_muscles: primaryMuscles,
            equipment_ids: form.equipment_ids,
            contraindicated_injury_ids: form.contraindicated_injury_ids,
            cues: form.cues.trim() || null,
            video_url: form.video_url.trim() || null,
            is_active: form.is_active,
          },
        });
      } else {
        await createExercise.mutateAsync({
          slug: form.slug.trim(),
          name: form.name.trim(),
          description: form.description.trim() || null,
          category: form.category,
          movement_pattern: form.movement_pattern,
          difficulty: form.difficulty,
          primary_muscles: primaryMuscles,
          equipment_ids: form.equipment_ids,
          contraindicated_injury_ids: form.contraindicated_injury_ids,
          cues: form.cues.trim() || null,
          video_url: form.video_url.trim() || null,
          is_active: form.is_active,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo guardar el ejercicio.');
    }
  };

  const handleToggleActive = async (exercise: IExercise) => {
    await updateExercise.mutateAsync({
      id: exercise.id,
      payload: { is_active: !exercise.is_active },
    });
  };

  const handleDelete = async (exercise: IExercise) => {
    if (!window.confirm(`¿Eliminar definitivamente "${exercise.name}"?`)) return;
    await deleteExercise.mutateAsync(exercise.id);
  };

  return (
    <div>
      <PageHeader
        title="Biblioteca de Ejercicios"
        description="Administra movimientos de fuerza, running, RAMP y rehabilitación con equipo requerido y contraindicaciones."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-magma px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-magma-hover"
          >
            <Plus className="h-4 w-4" />
            Nuevo ejercicio
          </button>
        }
      />

      <div className="mb-5 grid gap-3 rounded-2xl border border-border-subtle bg-bg-card p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, slug o indicación..."
            className="w-full rounded-xl border border-border-subtle bg-bg-base py-2.5 pr-3.5 pl-10 text-sm text-text-primary outline-none focus:border-magma"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as ExerciseCategory | '')}
          className="rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
        >
          <option value="">Todas las categorías</option>
          {Object.entries(EXERCISE_CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as ExperienceLevel | '')}
          className="rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
        >
          <option value="">Todos los niveles</option>
          {Object.entries(EXPERIENCE_LEVEL_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-bg-elevated/40 text-xs uppercase tracking-wider text-text-muted">
                <th className="px-5 py-3.5 font-medium">Ejercicio</th>
                <th className="px-4 py-3.5 font-medium">Categoría / Patrón</th>
                <th className="px-4 py-3.5 font-medium">Nivel</th>
                <th className="px-4 py-3.5 font-medium">Equipo y Contraindicaciones</th>
                <th className="px-4 py-3.5 font-medium">Estado</th>
                <th className="px-5 py-3.5 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-text-muted">
                    Cargando ejercicios...
                  </td>
                </tr>
              ) : exercises.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-text-muted">
                    No se encontraron ejercicios con los filtros actuales.
                  </td>
                </tr>
              ) : (
                exercises.map((exercise) => (
                  <tr key={exercise.id} className="transition hover:bg-bg-elevated/30">
                    <td className="px-5 py-4 align-top">
                      <p className="font-semibold text-text-primary">{exercise.name}</p>
                      <p className="mt-0.5 font-mono text-xs text-text-muted">{exercise.slug}</p>
                      {exercise.primary_muscles.length > 0 ? (
                        <p className="mt-1 text-xs text-text-secondary">
                          {exercise.primary_muscles.join(' · ')}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <div className="flex flex-col gap-1.5">
                        <StatusBadge variant="magma">
                          {EXERCISE_CATEGORY_LABELS[exercise.category]}
                        </StatusBadge>
                        <span className="text-xs text-text-muted">
                          {MOVEMENT_PATTERN_LABELS[exercise.movement_pattern]}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <StatusBadge variant="neutral">
                        {EXPERIENCE_LEVEL_LABELS[exercise.difficulty]}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <div className="flex max-w-xs flex-wrap gap-1.5">
                        {exercise.equipment_ids.map((id) => (
                          <StatusBadge key={`eq-${id}`} variant="info">
                            {equipmentNameById.get(id) ?? `#${id}`}
                          </StatusBadge>
                        ))}
                        {exercise.contraindicated_injury_ids.map((id) => (
                          <StatusBadge key={`inj-${id}`} variant="warning">
                            Evitar: {injuryNameById.get(id) ?? `#${id}`}
                          </StatusBadge>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(exercise)}
                        className="cursor-pointer"
                        title="Cambiar estado"
                      >
                        <StatusBadge variant={exercise.is_active ? 'success' : 'error'}>
                          {exercise.is_active ? 'Activo' : 'Inactivo'}
                        </StatusBadge>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(exercise)}
                          className="rounded-lg border border-border-subtle p-1.5 text-text-secondary transition hover:border-magma/50 hover:text-text-primary"
                          title="Editar ejercicio"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(exercise)}
                          className="rounded-lg border border-border-subtle p-1.5 text-text-muted transition hover:border-status-error/50 hover:text-status-error"
                          title="Eliminar ejercicio"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingExercise ? 'Editar ejercicio' : 'Nuevo ejercicio'}
        subtitle="Define biomecánica, equipo compatible y alertas por lesión."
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
                Nombre del ejercicio *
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
                    slug: slugTouched || editingExercise ? prev.slug : slugify(nextName),
                  }));
                }}
                placeholder="Ej. Sentadilla búlgara controlada"
                className="w-full rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Slug único *
              </label>
              <input
                type="text"
                required
                disabled={Boolean(editingExercise)}
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="sentadilla-bulgara"
                className="w-full rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Categoría
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value as ExerciseCategory }))
                }
                className="w-full rounded-xl border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(EXERCISE_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Patrón de movimiento
              </label>
              <select
                value={form.movement_pattern}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    movement_pattern: e.target.value as MovementPattern,
                  }))
                }
                className="w-full rounded-xl border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(MOVEMENT_PATTERN_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Dificultad
              </label>
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, difficulty: e.target.value as ExperienceLevel }))
                }
                className="w-full rounded-xl border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(EXPERIENCE_LEVEL_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Músculos principales (separados por coma)
            </label>
            <input
              type="text"
              value={form.primary_muscles_text}
              onChange={(e) => setForm((prev) => ({ ...prev, primary_muscles_text: e.target.value }))}
              placeholder="cuádriceps, glúteo medio, core"
              className="w-full rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-text-secondary">Equipo compatible</p>
            <div className="flex flex-wrap gap-2">
              {equipmentCatalog.map((eq) => {
                const selected = form.equipment_ids.includes(eq.id);
                return (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => toggleIdSelection('equipment_ids', eq.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      selected
                        ? 'border-magma bg-magma/15 text-magma-soft'
                        : 'border-border-subtle bg-bg-base text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    {eq.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-text-secondary">
              Contraindicado para lesiones (la IA evitará recomendarlo si el atleta tiene estas tags)
            </p>
            <div className="flex flex-wrap gap-2">
              {injuryCatalog.map((tag) => {
                const selected = form.contraindicated_injury_ids.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleIdSelection('contraindicated_injury_ids', tag.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      selected
                        ? 'border-status-warning bg-status-warning/15 text-status-warning'
                        : 'border-border-subtle bg-bg-base text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Cues técnicos para el atleta / agente IA
            </label>
            <textarea
              rows={2}
              value={form.cues}
              onChange={(e) => setForm((prev) => ({ ...prev, cues: e.target.value }))}
              placeholder="Ej. Mantén la rodilla alineada sobre el segundo dedo del pie."
              className="w-full rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                URL de video demo (opcional)
              </label>
              <input
                type="url"
                value={form.video_url}
                onChange={(e) => setForm((prev) => ({ ...prev, video_url: e.target.value }))}
                placeholder="https://..."
                className="w-full rounded-xl border border-border-subtle bg-bg-base px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <label className="flex items-center gap-2.5 self-end pb-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
                className="h-4 w-4 accent-magma"
              />
              Ejercicio activo en catálogo
            </label>
          </div>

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
              disabled={createExercise.isPending || updateExercise.isPending}
              className="rounded-xl bg-magma px-5 py-2 text-sm font-semibold text-white transition hover:bg-magma-hover disabled:opacity-60"
            >
              {editingExercise ? 'Guardar cambios' : 'Crear ejercicio'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
