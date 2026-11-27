import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, StatusBadge } from '@/components';
import {
  useCreateEquipment,
  useCreateInjury,
  useEquipmentCatalog,
  useInjuriesCatalog,
  useUpdateEquipment,
  useUpdateInjury,
} from '@/hooks';
import type { EquipmentCategory } from '@/types';
import { EQUIPMENT_CATEGORY_LABELS, slugify } from '@/utils/labels';

export function CatalogsView() {
  const { data: equipment = [] } = useEquipmentCatalog();
  const { data: injuries = [] } = useInjuriesCatalog();

  const createEquipment = useCreateEquipment();
  const updateEquipment = useUpdateEquipment();
  const createInjury = useCreateInjury();
  const updateInjury = useUpdateInjury();

  const [eqName, setEqName] = useState('');
  const [eqSlug, setEqSlug] = useState('');
  const [eqCategory, setEqCategory] = useState<EquipmentCategory>('strength');
  const [eqError, setEqError] = useState<string | null>(null);

  const [injName, setInjName] = useState('');
  const [injSlug, setInjSlug] = useState('');
  const [injRegion, setInjRegion] = useState('');
  const [injError, setInjError] = useState<string | null>(null);

  const handleAddEquipment = async (e: FormEvent) => {
    e.preventDefault();
    setEqError(null);
    try {
      await createEquipment.mutateAsync({
        slug: (eqSlug || slugify(eqName)).trim(),
        name: eqName.trim(),
        category: eqCategory,
      });
      setEqName('');
      setEqSlug('');
    } catch (err) {
      setEqError(err instanceof Error ? err.message : 'No se pudo agregar equipo.');
    }
  };

  const handleAddInjury = async (e: FormEvent) => {
    e.preventDefault();
    setInjError(null);
    try {
      await createInjury.mutateAsync({
        slug: (injSlug || slugify(injName)).trim(),
        name: injName.trim(),
        body_region: injRegion.trim(),
      });
      setInjName('');
      setInjSlug('');
      setInjRegion('');
    } catch (err) {
      setInjError(err instanceof Error ? err.message : 'No se pudo agregar tag.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Catálogos Base"
        description="Mantén actualizados los tipos de equipamiento y tags de lesiones que consumen el onboarding móvil y los ejercicios."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border-subtle bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">Equipamiento</h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Opciones que el atleta selecciona en su lugar de entrenamiento.
          </p>

          <form onSubmit={handleAddEquipment} className="mt-4 space-y-3 rounded-xl bg-bg-base p-4">
            {eqError ? <p className="text-xs text-status-error">{eqError}</p> : null}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                value={eqName}
                onChange={(e) => {
                  const val = e.target.value;
                  setEqName(val);
                  if (!eqSlug) setEqSlug(slugify(val));
                }}
                placeholder="Nombre (ej. Trineo Prowler)"
                className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-xs text-text-primary outline-none focus:border-magma"
              />
              <input
                type="text"
                required
                value={eqSlug}
                onChange={(e) => setEqSlug(e.target.value)}
                placeholder="slug_unico"
                className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 font-mono text-xs text-text-primary outline-none focus:border-magma"
              />
            </div>
            <div className="flex gap-2.5">
              <select
                value={eqCategory}
                onChange={(e) => setEqCategory(e.target.value as EquipmentCategory)}
                className="flex-1 rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-xs text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(EQUIPMENT_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={createEquipment.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-magma px-3.5 py-2 text-xs font-semibold text-white hover:bg-magma-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-border-subtle">
            {equipment.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-text-primary">{item.name}</p>
                  <p className="font-mono text-xs text-text-muted">
                    {item.slug} · {EQUIPMENT_CATEGORY_LABELS[item.category]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void updateEquipment.mutateAsync({
                      id: item.id,
                      payload: { is_active: !item.is_active },
                    })
                  }
                >
                  <StatusBadge variant={item.is_active ? 'success' : 'error'}>
                    {item.is_active ? 'Activo' : 'Inactivo'}
                  </StatusBadge>
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border-subtle bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">Tags de Lesión / Limitación</h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Etiquetas anatómicas usadas para contraindicaciones y triaje IA.
          </p>

          <form onSubmit={handleAddInjury} className="mt-4 space-y-3 rounded-xl bg-bg-base p-4">
            {injError ? <p className="text-xs text-status-error">{injError}</p> : null}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                value={injName}
                onChange={(e) => {
                  const val = e.target.value;
                  setInjName(val);
                  if (!injSlug) setInjSlug(slugify(val));
                }}
                placeholder="Nombre (ej. Cadera lateral)"
                className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-xs text-text-primary outline-none focus:border-magma"
              />
              <input
                type="text"
                required
                value={injSlug}
                onChange={(e) => setInjSlug(e.target.value)}
                placeholder="slug_unico"
                className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 font-mono text-xs text-text-primary outline-none focus:border-magma"
              />
            </div>
            <div className="flex gap-2.5">
              <input
                type="text"
                required
                value={injRegion}
                onChange={(e) => setInjRegion(e.target.value)}
                placeholder="Región corporal (ej. cadera, rodilla, espalda)"
                className="flex-1 rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-xs text-text-primary outline-none focus:border-magma"
              />
              <button
                type="submit"
                disabled={createInjury.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-magma px-3.5 py-2 text-xs font-semibold text-white hover:bg-magma-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-border-subtle">
            {injuries.map((tag) => (
              <div key={tag.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-text-primary">{tag.name}</p>
                  <p className="font-mono text-xs text-text-muted">
                    {tag.slug} · {tag.body_region}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void updateInjury.mutateAsync({
                      id: tag.id,
                      payload: { is_active: !tag.is_active },
                    })
                  }
                >
                  <StatusBadge variant={tag.is_active ? 'success' : 'error'}>
                    {tag.is_active ? 'Activo' : 'Inactivo'}
                  </StatusBadge>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
