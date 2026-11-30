import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowRight,
  CopyPlus,
  Film,
  GitBranch,
  Layers,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Modal, PageHeader, PainMeter, StatusBadge } from '@/components';
import {
  useCreateExercise,
  useDeleteExercise,
  useEquipmentCatalog,
  useExercises,
  useInjuriesCatalog,
  useUpdateExercise,
  useUploadExerciseMedia,
} from '@/hooks';
import type {
  ExerciseCategory,
  ExerciseTrackingType,
  ExperienceLevel,
  IExercise,
  MovementPattern,
} from '@/types';
import {
  EXERCISE_CATEGORY_LABELS,
  EXERCISE_TRACKING_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  MOVEMENT_PATTERN_LABELS,
  resolveBackendMediaUrl,
  slugify,
} from '@/utils/labels';

const LIBRARY_CATEGORY_LABELS: Record<string, string> = {
  upper_body: 'Tren superior',
  lower_body: 'Tren inferior',
  core: 'Core y zona media',
  full_body: 'Cuerpo completo',
  mobility: 'Movilidad',
  flexibility: 'Flexibilidad',
  activation: 'Activación',
  stability: 'Estabilidad',
  warmup_ramp: 'Calentamiento RAMP',
  cooldown: 'Vuelta a la calma',
  rehab_knee: 'Rehab: Rodilla',
  rehab_ankle: 'Rehab: Tobillo',
  rehab_hip: 'Rehab: Cadera',
  rehab_shoulder: 'Rehab: Hombro',
  rehab_back: 'Rehab: Espalda',
  rehab_wrist_elbow: 'Rehab: Muñeca/Codo',
  sports_running: 'Deporte: Running',
  sports_basketball: 'Deporte: Básquet',
  sports_soccer: 'Deporte: Fútbol',
  sports_cycling: 'Deporte: Ciclismo',
  sports_tennis: 'Deporte: Tenis',
  sports_volleyball: 'Deporte: Vóley',
  sports_general: 'Deporte: General / Multideporte',
};

interface IExerciseFormState {
  slug: string;
  name: string;
  description: string;
  category: ExerciseCategory;
  movement_pattern: MovementPattern;
  difficulty: ExperienceLevel;
  family_slug: string;
  variant_label: string;
  progression_level: number;
  regression_exercise_id: string;
  progression_exercise_id: string;
  tracking_type: ExerciseTrackingType;
  is_unilateral: boolean;
  pain_threshold_max: number;
  primary_muscles_text: string;
  equipment_ids: number[];
  contraindicated_injury_ids: number[];
  cues: string;
  safety_notes: string;
  media_path: string;
  is_active: boolean;
}

const EMPTY_FORM: IExerciseFormState = {
  slug: '',
  name: '',
  description: '',
  category: 'strength',
  movement_pattern: 'squat',
  difficulty: 'beginner',
  family_slug: '',
  variant_label: '',
  progression_level: 1,
  regression_exercise_id: '',
  progression_exercise_id: '',
  tracking_type: 'reps',
  is_unilateral: false,
  pain_threshold_max: 2,
  primary_muscles_text: '',
  equipment_ids: [],
  contraindicated_injury_ids: [],
  cues: '',
  safety_notes: '',
  media_path: '',
  is_active: true,
};

export function ExercisesView() {
  const [viewMode, setViewMode] = useState<'ladder' | 'table'>('ladder');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ExerciseCategory | ''>('');
  const [difficultyFilter, setDifficultyFilter] = useState<ExperienceLevel | ''>('');
  const [familyFilter, setFamilyFilter] = useState('');
  const [libraryCategoryFilter, setLibraryCategoryFilter] = useState('');
  const [lightboxExercise, setLightboxExercise] = useState<IExercise | null>(null);

  const { data: allExercises = [] } = useExercises({ active_only: false });
  const { data: exercises = [], isLoading } = useExercises({
    search,
    category: categoryFilter,
    difficulty: difficultyFilter,
    family_slug: familyFilter || undefined,
    library_category: libraryCategoryFilter || undefined,
    active_only: false,
  });
  const { data: equipmentCatalog = [] } = useEquipmentCatalog();
  const { data: injuryCatalog = [] } = useInjuriesCatalog();

  const createExercise = useCreateExercise();
  const updateExercise = useUpdateExercise();
  const deleteExercise = useDeleteExercise();
  const uploadMedia = useUploadExerciseMedia();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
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
  const exerciseNameById = useMemo(
    () => new Map(allExercises.map((item) => [item.id, item.name])),
    [allExercises],
  );
  const familyOptions = useMemo(() => {
    const families = new Set<string>();
    for (const ex of allExercises) {
      if (ex.family_slug) families.add(ex.family_slug);
    }
    return Array.from(families).sort();
  }, [allExercises]);

  const groupedByFamily = useMemo(() => {
    const families = new Map<string, IExercise[]>();
    const standalone: IExercise[] = [];
    for (const ex of exercises) {
      if (ex.family_slug) {
        const list = families.get(ex.family_slug) ?? [];
        list.push(ex);
        families.set(ex.family_slug, list);
      } else {
        standalone.push(ex);
      }
    }
    for (const list of families.values()) {
      list.sort((a, b) => a.progression_level - b.progression_level);
    }
    return {
      families: Array.from(families.entries()),
      standalone,
    };
  }, [exercises]);

  const openCreateModal = () => {
    setEditingExercise(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openCreateVariantModal = (base: IExercise) => {
    const family = base.family_slug || base.slug;
    setEditingExercise(null);
    setForm({
      ...EMPTY_FORM,
      name: `${base.name} — `,
      slug: `${family}-`,
      description: base.description ?? '',
      category: base.category,
      movement_pattern: base.movement_pattern,
      difficulty: base.difficulty,
      family_slug: family,
      variant_label: '',
      progression_level: Math.min(10, base.progression_level + 1),
      regression_exercise_id: base.id,
      progression_exercise_id: '',
      tracking_type: base.tracking_type,
      is_unilateral: base.is_unilateral,
      pain_threshold_max: base.pain_threshold_max,
      primary_muscles_text: base.primary_muscles.join(', '),
      equipment_ids: base.equipment_ids,
      contraindicated_injury_ids: base.contraindicated_injury_ids,
      cues: base.cues ?? '',
      safety_notes: base.safety_notes ?? '',
      media_path: '',
      is_active: true,
    });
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
      family_slug: exercise.family_slug ?? '',
      variant_label: exercise.variant_label ?? '',
      progression_level: exercise.progression_level,
      regression_exercise_id: exercise.regression_exercise_id ?? '',
      progression_exercise_id: exercise.progression_exercise_id ?? '',
      tracking_type: exercise.tracking_type,
      is_unilateral: exercise.is_unilateral,
      pain_threshold_max: exercise.pain_threshold_max,
      primary_muscles_text: exercise.primary_muscles.join(', '),
      equipment_ids: exercise.equipment_ids,
      contraindicated_injury_ids: exercise.contraindicated_injury_ids,
      cues: exercise.cues ?? '',
      safety_notes: exercise.safety_notes ?? '',
      media_path: exercise.media_path ?? '',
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

  const handleWebpUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFormError(null);
    try {
      const res = await uploadMedia.mutateAsync({
        file,
        slugHint: form.slug || slugify(form.name),
      });
      setForm((prev) => ({ ...prev, media_path: res.media_path }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo subir el clip WebP.');
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (
      form.regression_exercise_id &&
      form.progression_exercise_id &&
      form.regression_exercise_id === form.progression_exercise_id
    ) {
      setFormError('La variante de regresión y la de progresión no pueden ser iguales.');
      return;
    }

    const primaryMuscles = form.primary_muscles_text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const commonPayload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      category: form.category,
      movement_pattern: form.movement_pattern,
      difficulty: form.difficulty,
      family_slug: form.family_slug.trim() ? slugify(form.family_slug) : null,
      variant_label: form.variant_label.trim() || null,
      progression_level: form.progression_level,
      regression_exercise_id: form.regression_exercise_id || null,
      progression_exercise_id: form.progression_exercise_id || null,
      tracking_type: form.tracking_type,
      is_unilateral: form.is_unilateral,
      pain_threshold_max: form.pain_threshold_max,
      primary_muscles: primaryMuscles,
      equipment_ids: form.equipment_ids,
      contraindicated_injury_ids: form.contraindicated_injury_ids,
      cues: form.cues.trim() || null,
      safety_notes: form.safety_notes.trim() || null,
      media_path: form.media_path.trim() || null,
      is_active: form.is_active,
    };

    try {
      if (editingExercise) {
        await updateExercise.mutateAsync({
          id: editingExercise.id,
          payload: commonPayload,
        });
      } else {
        await createExercise.mutateAsync({
          slug: form.slug.trim(),
          ...commonPayload,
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

  const linkableExercises = allExercises.filter((ex) => ex.id !== editingExercise?.id);
  const previewMediaUrl = resolveBackendMediaUrl(form.media_path);

  return (
    <div>
      <PageHeader
        title="Laboratorio de Ejercicios"
        description="Organiza clips animados WebP, escaleras de progresión por familia y reglas clínicas para prescripción."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-border-subtle bg-bg-card p-1">
              <button
                type="button"
                onClick={() => setViewMode('ladder')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'ladder'
                    ? 'bg-bg-elevated text-text-primary'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5 text-magma-soft" />
                Escaleras
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'table'
                    ? 'bg-bg-elevated text-text-primary'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <List className="h-3.5 w-3.5 text-magma-soft" />
                Tabla
              </button>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-magma px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-magma-hover"
            >
              <Plus className="h-4 w-4" />
              Nuevo ejercicio
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-3 rounded-2xl border border-border-subtle bg-bg-card p-4 md:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, familia o variante..."
            className="w-full rounded-xl border border-border-subtle py-2.5 pr-3.5 pl-10 text-sm text-text-primary outline-none focus:border-magma"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as ExerciseCategory | '')}
          className="rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
        >
          <option value="">Todas las categorías</option>
          {Object.entries(EXERCISE_CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={libraryCategoryFilter}
          onChange={(e) => setLibraryCategoryFilter(e.target.value)}
          className="rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
        >
          <option value="">Biblioteca / Uso (todas)</option>
          {Object.entries(LIBRARY_CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as ExperienceLevel | '')}
          className="rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
        >
          <option value="">Todos los niveles</option>
          {Object.entries(EXPERIENCE_LEVEL_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={familyFilter}
          onChange={(e) => setFamilyFilter(e.target.value)}
          className="rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-magma"
        >
          <option value="">Todas las familias</option>
          {familyOptions.map((fam) => (
            <option key={fam} value={fam}>
              Familia: {fam}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-border-subtle bg-bg-card px-5 py-10 text-center text-sm text-text-muted">
          Cargando laboratorio de ejercicios...
        </div>
      ) : exercises.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-bg-card px-5 py-10 text-center text-sm text-text-muted">
          No se encontraron ejercicios con los filtros actuales.
        </div>
      ) : viewMode === 'ladder' ? (
        <div className="space-y-6">
          {groupedByFamily.families.map(([familySlug, variants]) => {
            const lastVariant = variants[variants.length - 1];
            return (
              <section
                key={familySlug}
                className="rounded-2xl border border-border-subtle bg-bg-card p-5"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 text-magma" />
                    <h2 className="text-base font-bold text-text-primary">
                      Familia: <span className="font-mono text-magma-soft">{familySlug}</span>
                    </h2>
                    <StatusBadge variant="neutral">
                      {variants.length} variante{variants.length === 1 ? '' : 's'}
                    </StatusBadge>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateVariantModal(lastVariant)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-magma/40 bg-magma/10 px-3 py-1.5 text-xs font-semibold text-magma-soft hover:bg-magma/20"
                  >
                    <CopyPlus className="h-3.5 w-3.5" />
                    Añadir nivel {Math.min(10, lastVariant.progression_level + 1)}
                  </button>
                </div>

                <div className="flex items-stretch gap-3 overflow-x-auto pb-2">
                  {variants.map((ex, idx) => {
                    const thumbUrl = resolveBackendMediaUrl(ex.media_path);
                    return (
                      <div key={ex.id} className="flex items-center gap-3">
                        <div className="flex w-72 shrink-0 flex-col justify-between rounded-xl border border-border-subtle bg-bg-base p-4 transition hover:border-border-strong">
                          <div>
                            <div className="mb-3 flex items-center justify-between">
                              <span className="tabular-nums font-mono text-xs font-semibold text-magma-soft">
                                NIVEL {ex.progression_level}
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleToggleActive(ex)}
                                className="cursor-pointer"
                              >
                                <StatusBadge variant={ex.is_active ? 'success' : 'error'}>
                                  {ex.is_active ? 'Activo' : 'Inactivo'}
                                </StatusBadge>
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => thumbUrl && setLightboxExercise(ex)}
                              className="group relative mb-3 flex h-36 w-full items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-bg-card"
                            >
                              {thumbUrl ? (
                                <img
                                  src={thumbUrl}
                                  alt={ex.name}
                                  className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-1 text-text-muted">
                                  <Film className="h-6 w-6" />
                                  <span className="text-[11px]">Sin clip WebP</span>
                                </div>
                              )}
                            </button>

                            <h3 className="font-semibold text-text-primary">{ex.name}</h3>
                            {ex.variant_label ? (
                              <p className="mt-0.5 text-xs text-text-secondary">
                                {ex.variant_label}
                              </p>
                            ) : null}

                            {ex.description || ex.cues ? (
                              <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-text-secondary">
                                {ex.description ?? ex.cues}
                              </p>
                            ) : null}

                            <div className="mt-3 flex flex-wrap gap-1">
                              <StatusBadge variant="neutral">
                                {EXERCISE_TRACKING_TYPE_LABELS[ex.tracking_type]}
                              </StatusBadge>
                              {ex.is_unilateral ? (
                                <StatusBadge variant="info">Unilateral</StatusBadge>
                              ) : null}
                              {ex.rehabilitation ? (
                                <StatusBadge variant="success">
                                  Rehab{ex.rehabilitation_phase ? ` F${ex.rehabilitation_phase}` : ''}
                                </StatusBadge>
                              ) : null}
                              {ex.impact_level === 'high' ? (
                                <StatusBadge variant="warning">Alto impacto</StatusBadge>
                              ) : null}
                            </div>

                            {ex.library_categories?.length > 0 ? (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {ex.library_categories.slice(0, 3).map((catSlug) => (
                                  <span
                                    key={catSlug}
                                    className="rounded-md border border-border-subtle bg-bg-card px-1.5 py-0.5 text-[10px] text-text-secondary"
                                  >
                                    {LIBRARY_CATEGORY_LABELS[catSlug] ?? catSlug}
                                  </span>
                                ))}
                              </div>
                            ) : null}

                            <div className="mt-3 flex items-center justify-between text-xs">
                              <span className="text-text-muted">Dolor tolerable:</span>
                              <PainMeter maxPain={ex.pain_threshold_max} compact />
                            </div>

                            {ex.safety_notes ? (
                              <p className="mt-2.5 line-clamp-2 rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-[11px] text-text-muted">
                                {ex.safety_notes}
                              </p>
                            ) : null}
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                            <div className="flex flex-wrap gap-1">
                              {ex.equipment_ids.slice(0, 2).map((id) => (
                                <span
                                  key={id}
                                  className="rounded-md bg-bg-elevated px-2 py-0.5 text-[10px] text-text-secondary"
                                >
                                  {equipmentNameById.get(id) ?? `#${id}`}
                                </span>
                              ))}
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(ex)}
                                className="rounded-lg border border-border-subtle p-1.5 text-text-secondary hover:border-magma/50 hover:text-text-primary"
                                title="Editar"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDelete(ex)}
                                className="rounded-lg border border-border-subtle p-1.5 text-text-muted hover:border-status-error/50 hover:text-status-error"
                                title="Eliminar"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {idx < variants.length - 1 ? (
                          <ArrowRight className="h-5 w-5 shrink-0 text-magma-soft" />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {groupedByFamily.standalone.length > 0 ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                  Ejercicios independientes ({groupedByFamily.standalone.length})
                </h2>
                <span className="text-xs text-text-muted">
                  Usa el botón <CopyPlus className="inline h-3 w-3 text-magma-soft" /> para iniciar su familia de variantes
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {groupedByFamily.standalone.map((ex) => {
                  const thumbUrl = resolveBackendMediaUrl(ex.media_path);
                  return (
                    <div
                      key={ex.id}
                      className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-card p-4 transition hover:border-border-strong"
                    >
                      <div className="flex gap-3.5">
                        <button
                          type="button"
                          onClick={() => thumbUrl && setLightboxExercise(ex)}
                          className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-bg-base"
                        >
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={ex.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Film className="h-5 w-5 text-text-muted" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <StatusBadge variant="magma">
                              {EXERCISE_CATEGORY_LABELS[ex.category]}
                            </StatusBadge>
                            <StatusBadge variant="neutral">
                              {EXPERIENCE_LEVEL_LABELS[ex.difficulty]}
                            </StatusBadge>
                          </div>
                          <h3 className="mt-1.5 truncate font-semibold text-text-primary">
                            {ex.name}
                          </h3>
                          <p className="truncate font-mono text-[11px] text-text-muted">
                            {ex.slug}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                        <PainMeter maxPain={ex.pain_threshold_max} compact />
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openCreateVariantModal(ex)}
                            className="rounded-lg border border-border-subtle p-1.5 text-text-secondary hover:border-magma/50 hover:text-magma-soft"
                            title="Crear variante"
                          >
                            <CopyPlus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(ex)}
                            className="rounded-lg border border-border-subtle p-1.5 text-text-secondary hover:border-magma/50 hover:text-text-primary"
                            title="Editar"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(ex)}
                            className="rounded-lg border border-border-subtle p-1.5 text-text-muted hover:border-status-error/50 hover:text-status-error"
                            title="Eliminar"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-bg-elevated/40 text-xs uppercase tracking-wider text-text-muted">
                  <th className="px-5 py-3.5 font-medium">Clip / Ejercicio</th>
                  <th className="px-4 py-3.5 font-medium">Familia y Progresión</th>
                  <th className="px-4 py-3.5 font-medium">Prescripción y Reglas</th>
                  <th className="px-4 py-3.5 font-medium">Equipo y Contraindicaciones</th>
                  <th className="px-4 py-3.5 font-medium">Estado</th>
                  <th className="px-5 py-3.5 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {exercises.map((exercise) => {
                  const thumbUrl = resolveBackendMediaUrl(exercise.media_path);
                  return (
                    <tr key={exercise.id} className="transition hover:bg-bg-elevated/30">
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => thumbUrl && setLightboxExercise(exercise)}
                            className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-bg-base"
                          >
                            {thumbUrl ? (
                              <img
                                src={thumbUrl}
                                alt={exercise.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Film className="h-5 w-5 text-text-muted" />
                            )}
                          </button>
                          <div>
                            <p className="font-semibold text-text-primary">{exercise.name}</p>
                            <p className="mt-0.5 font-mono text-xs text-text-muted">
                              {exercise.slug}
                            </p>
                            {exercise.primary_muscles.length > 0 || exercise.muscle_group ? (
                              <p className="mt-1 text-xs text-text-secondary">
                                {exercise.muscle_group ? `[${exercise.muscle_group}] ` : ''}
                                {exercise.primary_muscles.join(' · ')}
                                {exercise.emphasis_region ? ` (${exercise.emphasis_region})` : ''}
                                {exercise.secondary_muscles?.length
                                  ? ` + ${exercise.secondary_muscles.join(', ')}`
                                  : ''}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge variant="magma">
                              {EXERCISE_CATEGORY_LABELS[exercise.category]}
                            </StatusBadge>
                            {exercise.family_slug ? (
                              <StatusBadge variant="info">
                                {exercise.family_slug} · Nv.{exercise.progression_level}
                              </StatusBadge>
                            ) : null}
                            {exercise.is_technical_variant ? (
                              <StatusBadge variant="neutral">Variante técnica</StatusBadge>
                            ) : null}
                          </div>
                          <span className="text-xs text-text-muted">
                            {MOVEMENT_PATTERN_LABELS[exercise.movement_pattern]} ·{' '}
                            {EXPERIENCE_LEVEL_LABELS[exercise.difficulty]}
                          </span>
                          {exercise.regression_exercise_id ? (
                            <span className="text-[11px] text-text-muted">
                              ↓ Regresión:{' '}
                              {exerciseNameById.get(exercise.regression_exercise_id) ?? 'Enlazada'}
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="flex flex-col gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            <StatusBadge variant="neutral">
                              {EXERCISE_TRACKING_TYPE_LABELS[exercise.tracking_type]}
                            </StatusBadge>
                            {exercise.is_unilateral ? (
                              <StatusBadge variant="info">Unilateral</StatusBadge>
                            ) : null}
                          </div>
                          <PainMeter maxPain={exercise.pain_threshold_max} compact />
                        </div>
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
                            onClick={() => openCreateVariantModal(exercise)}
                            className="rounded-lg border border-border-subtle p-1.5 text-text-secondary transition hover:border-magma/50 hover:text-magma-soft"
                            title="Crear variante"
                          >
                            <CopyPlus className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(exercise)}
                            className="rounded-lg border border-border-subtle p-1.5 text-text-secondary transition hover:border-magma/50 hover:text-text-primary"
                            title="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(exercise)}
                            className="rounded-lg border border-border-subtle p-1.5 text-text-muted transition hover:border-status-error/50 hover:text-status-error"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(lightboxExercise)}
        onClose={() => setLightboxExercise(null)}
        title={lightboxExercise?.name ?? 'Vista previa de movimiento'}
        subtitle={lightboxExercise?.cues ?? undefined}
        maxWidthClass="max-w-lg"
      >
        {lightboxExercise?.media_path ? (
          <div className="space-y-4">
            <img
              src={resolveBackendMediaUrl(lightboxExercise.media_path) ?? ''}
              alt={lightboxExercise.name}
              className="max-h-96 w-full rounded-xl border border-border-subtle bg-bg-base object-contain"
            />
            {lightboxExercise.safety_notes ? (
              <div className="rounded-xl border border-status-warning/35 bg-status-warning/10 p-3 text-xs text-status-warning">
                {lightboxExercise.safety_notes}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingExercise ? 'Editar ejercicio' : 'Nuevo ejercicio'}
        subtitle="Sube su clip WebP animado, define familia/progresión y establece validaciones para la IA."
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError ? (
            <div className="rounded-xl border border-status-error/40 bg-status-error/10 p-3 text-sm text-status-error">
              {formError}
            </div>
          ) : null}

          <div className="rounded-2xl border border-border-subtle bg-bg-base p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-bg-card">
                {previewMediaUrl ? (
                  <img
                    src={previewMediaUrl}
                    alt="Vista previa clip WebP"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Film className="h-7 w-7 text-text-muted" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-xs font-semibold text-text-primary">
                  Clip animado del ejercicio (.webp)
                </p>
                <p className="text-xs text-text-muted">
                  El archivo se guarda en el backend y en la base de datos solo se registra su ruta relativa.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".webp,image/webp"
                    onChange={(e) => void handleWebpUpload(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadMedia.isPending}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-magma/50 bg-magma/15 px-3 py-1.5 text-xs font-semibold text-magma-soft transition hover:bg-magma/25 disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadMedia.isPending
                      ? 'Subiendo WebP...'
                      : form.media_path
                        ? 'Reemplazar clip WebP'
                        : 'Subir clip WebP'}
                  </button>
                  {form.media_path ? (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, media_path: '' }))}
                      className="inline-flex items-center gap-1 rounded-xl border border-border-subtle px-2.5 py-1.5 text-xs text-text-muted hover:text-status-error"
                    >
                      <X className="h-3.5 w-3.5" />
                      Quitar
                    </button>
                  ) : null}
                </div>
                {form.media_path ? (
                  <p className="truncate font-mono text-[11px] text-text-secondary">
                    Ruta BD: {form.media_path}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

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
                placeholder="Ej. Clamshell con banda elástica"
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
                disabled={Boolean(editingExercise)}
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="clamshell-con-banda"
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma disabled:opacity-60"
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
                className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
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
                className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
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
                className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(EXPERIENCE_LEVEL_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-border-subtle bg-bg-base p-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-magma-soft">
              Familia, Variantes y Escalera de Progresión
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  Familia (ej. clamshell)
                </label>
                <input
                  type="text"
                  value={form.family_slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, family_slug: e.target.value }))}
                  placeholder="clamshell"
                  className="w-full rounded-xl border border-border-subtle px-3 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  Etiqueta de variante
                </label>
                <input
                  type="text"
                  value={form.variant_label}
                  onChange={(e) => setForm((prev) => ({ ...prev, variant_label: e.target.value }))}
                  placeholder="Con banda / Elevado"
                  className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  Nivel de progresión (1–10)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.progression_level}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      progression_level: Number.parseInt(e.target.value || '1', 10),
                    }))
                  }
                  className="w-full rounded-xl border border-border-subtle px-3 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  Regresión (variante más fácil si hay dolor)
                </label>
                <select
                  value={form.regression_exercise_id}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, regression_exercise_id: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
                >
                  <option value="">Sin regresión directa</option>
                  {linkableExercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  Progresión (siguiente nivel)
                </label>
                <select
                  value={form.progression_exercise_id}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, progression_exercise_id: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
                >
                  <option value="">Sin progresión directa</option>
                  {linkableExercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Tipo de prescripción
              </label>
              <select
                value={form.tracking_type}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    tracking_type: e.target.value as ExerciseTrackingType,
                  }))
                }
                className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(EXERCISE_TRACKING_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Dolor máximo tolerable (0–10)
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={form.pain_threshold_max}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    pain_threshold_max: Number.parseInt(e.target.value || '0', 10),
                  }))
                }
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <label className="flex items-center gap-2.5 self-end pb-2 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={form.is_unilateral}
                onChange={(e) => setForm((prev) => ({ ...prev, is_unilateral: e.target.checked }))}
                className="h-4 w-4 accent-magma"
              />
              Se ejecuta por lado (unilateral)
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Músculos principales (separados por coma)
            </label>
            <input
              type="text"
              value={form.primary_muscles_text}
              onChange={(e) => setForm((prev) => ({ ...prev, primary_muscles_text: e.target.value }))}
              placeholder="glúteo medio, rotadores externos de cadera"
              className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-text-secondary">
              Equipo requerido / compatible
            </p>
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
              Contraindicado para lesiones (la IA lo excluirá si el atleta tiene estas alertas)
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Cues técnicos para el atleta
              </label>
              <textarea
                rows={2}
                value={form.cues}
                onChange={(e) => setForm((prev) => ({ ...prev, cues: e.target.value }))}
                placeholder="Pelvis quieta, abre la rodilla controlando la bajada."
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Validaciones / reglas de seguridad para la IA
              </label>
              <textarea
                rows={2}
                value={form.safety_notes}
                onChange={(e) => setForm((prev) => ({ ...prev, safety_notes: e.target.value }))}
                placeholder="Ej. Requiere banda; si dolor > 2/10 bajar a clamshell base."
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
              className="h-4 w-4 accent-magma"
            />
            Ejercicio activo en catálogo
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
