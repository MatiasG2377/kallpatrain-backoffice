import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  CornerDownLeft,
  Dumbbell,
  Flag,
  LayoutDashboard,
  Search,
  Tags,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAiAgents, useExercises, useRaces } from '@/hooks';

interface ICommandItem {
  id: string;
  group: string;
  label: string;
  meta?: string;
  to: string;
}

interface ICommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const BASE_ROUTES: ICommandItem[] = [
  { id: 'nav-home', group: 'Navegación', label: 'Centro de Operaciones', meta: 'Resumen', to: '/' },
  { id: 'nav-ex', group: 'Navegación', label: 'Biblioteca de Ejercicios', meta: 'Clips WebP & Progresiones', to: '/exercises' },
  { id: 'nav-races', group: 'Navegación', label: 'Carreras Próximas', meta: 'Altitud & Temporada', to: '/races' },
  { id: 'nav-ai', group: 'Navegación', label: 'Orquestador de Agentes IA', meta: 'Prompts & Triggers', to: '/ai-agents' },
  { id: 'nav-users', group: 'Navegación', label: 'Atletas y Usuarios', meta: 'PAR-Q & Roles', to: '/users' },
  { id: 'nav-cat', group: 'Navegación', label: 'Catálogos Base', meta: 'Equipo & Lesiones', to: '/catalogs' },
];

export function CommandPalette({ isOpen, onClose }: ICommandPaletteProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: exercises = [] } = useExercises({ active_only: false });
  const { data: races = [] } = useRaces(false);
  const { data: agents = [] } = useAiAgents();

  const items = useMemo<ICommandItem[]>(() => {
    const dynamic: ICommandItem[] = [
      ...BASE_ROUTES,
      ...exercises.slice(0, 20).map((ex) => ({
        id: `ex-${ex.id}`,
        group: 'Ejercicios',
        label: ex.name,
        meta: ex.family_slug ? `${ex.family_slug} · Nv.${ex.progression_level}` : ex.category,
        to: '/exercises',
      })),
      ...races.slice(0, 10).map((race) => ({
        id: `race-${race.id}`,
        group: 'Carreras',
        label: race.name,
        meta: race.city ? `${race.city} · ${race.distance}` : race.distance,
        to: '/races',
      })),
      ...agents.map((ag) => ({
        id: `ag-${ag.id}`,
        group: 'Agentes IA',
        label: ag.name,
        meta: `${ag.model_name} · v${ag.version}`,
        to: '/ai-agents',
      })),
    ];

    const normalized = query.trim().toLowerCase();
    if (!normalized) return dynamic.slice(0, 12);
    return dynamic
      .filter(
        (item) =>
          item.label.toLowerCase().includes(normalized) ||
          (item.meta?.toLowerCase().includes(normalized) ?? false) ||
          item.group.toLowerCase().includes(normalized),
      )
      .slice(0, 12);
  }, [query, exercises, races, agents]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        navigate(items[activeIndex].to);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, items, activeIndex, navigate, onClose]);

  if (!isOpen) return null;

  const groupIcon = (group: string) => {
    switch (group) {
      case 'Ejercicios':
        return <Dumbbell className="h-3.5 w-3.5 text-magma-soft" />;
      case 'Carreras':
        return <Flag className="h-3.5 w-3.5 text-amber-fire" />;
      case 'Agentes IA':
        return <Bot className="h-3.5 w-3.5 text-status-info" />;
      case 'Usuarios':
        return <Users className="h-3.5 w-3.5 text-text-muted" />;
      case 'Catálogos':
        return <Tags className="h-3.5 w-3.5 text-text-muted" />;
      default:
        return <LayoutDashboard className="h-3.5 w-3.5 text-text-muted" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-24 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border-strong bg-bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5">
          <Search className="h-4 w-4 text-magma" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Ir a vista, buscar ejercicio, familia, carrera o agente IA..."
            className="w-full border-0 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
          <kbd className="rounded-md border border-border-subtle bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-text-muted">
              Sin coincidencias para &ldquo;{query}&rdquo;.
            </p>
          ) : (
            items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    navigate(item.to);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    selected
                      ? 'bg-magma/15 text-text-primary'
                      : 'text-text-secondary hover:bg-bg-elevated'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {groupIcon(item.group)}
                    <span className="truncate font-medium">{item.label}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.meta ? (
                      <span className="font-mono text-[11px] text-text-muted">{item.meta}</span>
                    ) : null}
                    {selected ? <CornerDownLeft className="h-3.5 w-3.5 text-magma-soft" /> : null}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
