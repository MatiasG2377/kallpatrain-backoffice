import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  Check,
  Clock,
  Cpu,
  Play,
  Plus,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Modal, PageHeader, StatusBadge } from '@/components';
import {
  useAiAgents,
  useAiExecutionLogs,
  useCreateAiAgent,
  useDeleteAiAgent,
  useGenerateUserPlan,
  usePreviewAiAgent,
  useUpdateAiAgent,
  useUsers,
} from '@/hooks';
import type {
  AgentTriggerAction,
  IAiAgent,
  IAiAgentPreviewResponse,
  ITrainingPlan,
} from '@/types';
import {
  AGENT_CONTEXT_VARIABLES,
  AI_AGENT_PRESETS,
  AVAILABLE_AGENT_TOOLS,
  TRIGGER_ACTION_LABELS,
} from '@/utils/labels';

const LIFECYCLE_STAGES: Array<{ trigger: AgentTriggerAction; short: string }> = [
  { trigger: 'on_onboarding_complete', short: 'Onboarding' },
  { trigger: 'on_generate_weekly_plan', short: 'Plan Semanal' },
  { trigger: 'on_pain_report', short: 'Triaje Dolor' },
  { trigger: 'on_workout_complete', short: 'Post-Sesión' },
  { trigger: 'on_chat_coach', short: 'Chat Coach' },
];

interface IAgentFormState {
  key: string;
  name: string;
  role_description: string;
  trigger_action: AgentTriggerAction;
  model_name: string;
  temperature: string;
  max_tokens: string;
  allowed_tools: string[];
  system_prompt: string;
  prompt_template: string;
  is_active: boolean;
}

function agentToForm(agent: IAiAgent): IAgentFormState {
  return {
    key: agent.key,
    name: agent.name,
    role_description: agent.role_description,
    trigger_action: agent.trigger_action,
    model_name: agent.model_name,
    temperature: String(Number(agent.temperature)),
    max_tokens: String(agent.max_tokens),
    allowed_tools: agent.allowed_tools,
    system_prompt: agent.system_prompt,
    prompt_template: agent.prompt_template,
    is_active: agent.is_active,
  };
}

export function AiAgentsView() {
  const { data: agents = [], isLoading } = useAiAgents();
  const { data: users = [] } = useUsers();

  const createAgent = useCreateAiAgent();
  const updateAgent = useUpdateAiAgent();
  const deleteAgent = useDeleteAiAgent();
  const previewAgent = usePreviewAiAgent();
  const generatePlan = useGenerateUserPlan();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<IAgentFormState | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [previewUserId, setPreviewUserId] = useState<string>('');
  const [previewResult, setPreviewResult] = useState<IAiAgentPreviewResponse | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<ITrainingPlan | null>(null);
  const [planGenError, setPlanGenError] = useState<string | null>(null);
  const [logsFilterByAgent, setLogsFilterByAgent] = useState<boolean>(false);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<IAgentFormState>({
    key: AI_AGENT_PRESETS[0].key,
    name: AI_AGENT_PRESETS[0].name,
    role_description: AI_AGENT_PRESETS[0].role_description,
    trigger_action: AI_AGENT_PRESETS[0].trigger_action,
    model_name: AI_AGENT_PRESETS[0].model_name,
    temperature: String(AI_AGENT_PRESETS[0].temperature),
    max_tokens: String(AI_AGENT_PRESETS[0].max_tokens),
    allowed_tools: AI_AGENT_PRESETS[0].allowed_tools,
    system_prompt: AI_AGENT_PRESETS[0].system_prompt,
    prompt_template: AI_AGENT_PRESETS[0].prompt_template,
    is_active: true,
  });
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    if (agents.length === 0) {
      setSelectedId(null);
      setForm(null);
      return;
    }
    const existing = agents.find((a) => a.id === selectedId) ?? agents[0];
    if (existing.id !== selectedId || form === null) {
      setSelectedId(existing.id);
      setForm(agentToForm(existing));
      setPreviewResult(null);
    }
  }, [agents, selectedId, form]);

  const selectedAgent = agents.find((a) => a.id === selectedId) ?? null;
  const { data: logs = [], isLoading: isLogsLoading } = useAiExecutionLogs(
    logsFilterByAgent ? selectedAgent?.key : undefined,
  );

  const selectAgent = (agent: IAiAgent) => {
    setSelectedId(agent.id);
    setForm(agentToForm(agent));
    setSaveMessage(null);
    setSaveError(null);
    setPreviewResult(null);
  };

  const toggleTool = (tool: string, target: 'edit' | 'create') => {
    const updater = (prev: IAgentFormState): IAgentFormState => ({
      ...prev,
      allowed_tools: prev.allowed_tools.includes(tool)
        ? prev.allowed_tools.filter((t) => t !== tool)
        : [...prev.allowed_tools, tool],
    });
    if (target === 'edit') {
      setForm((prev) => (prev ? updater(prev) : prev));
    } else {
      setCreateForm(updater);
    }
  };

  const appendVariable = (token: string) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            prompt_template: prev.prompt_template ? `${prev.prompt_template} ${token}` : token,
          }
        : prev,
    );
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedAgent || !form) return;
    setSaveMessage(null);
    setSaveError(null);

    try {
      const updated = await updateAgent.mutateAsync({
        id: selectedAgent.id,
        payload: {
          name: form.name.trim(),
          role_description: form.role_description.trim(),
          trigger_action: form.trigger_action,
          model_name: form.model_name.trim(),
          temperature: Number(form.temperature),
          max_tokens: Number.parseInt(form.max_tokens, 10),
          allowed_tools: form.allowed_tools,
          system_prompt: form.system_prompt.trim(),
          prompt_template: form.prompt_template.trim(),
          is_active: form.is_active,
        },
      });
      setForm(agentToForm(updated));
      setSaveMessage(`Configuración guardada (versión actual: v${updated.version}).`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'No se pudo actualizar el agente.');
    }
  };

  const handlePreview = async () => {
    if (!selectedAgent) return;
    const res = await previewAgent.mutateAsync({
      id: selectedAgent.id,
      payload: { user_id: previewUserId || null },
    });
    setPreviewResult(res);
  };

  const handleGeneratePlan = async () => {
    setPlanGenError(null);
    const targetUser =
      users.find((u) => u.id === previewUserId) ??
      users.find((u) => u.onboarding_completed) ??
      users[0];
    if (!targetUser) {
      setPlanGenError('No hay atletas registrados para generar un plan.');
      return;
    }
    try {
      const plan = await generatePlan.mutateAsync(targetUser.id);
      setGeneratedPlan(plan);
    } catch (err) {
      setPlanGenError(err instanceof Error ? err.message : 'Error generando plan IA.');
    }
  };

  const handleDelete = async () => {
    if (!selectedAgent) return;
    if (!window.confirm(`¿Eliminar el agente "${selectedAgent.name}" (${selectedAgent.key})?`)) {
      return;
    }
    await deleteAgent.mutateAsync(selectedAgent.id);
    setSelectedId(null);
    setForm(null);
  };

  const handleCreateSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setCreateError(null);
    try {
      const created = await createAgent.mutateAsync({
        key: createForm.key.trim(),
        name: createForm.name.trim(),
        role_description: createForm.role_description.trim(),
        trigger_action: createForm.trigger_action,
        model_name: createForm.model_name.trim(),
        temperature: Number(createForm.temperature),
        max_tokens: Number.parseInt(createForm.max_tokens, 10),
        allowed_tools: createForm.allowed_tools,
        system_prompt: createForm.system_prompt.trim(),
        prompt_template: createForm.prompt_template.trim(),
        is_active: createForm.is_active,
      });
      setCreateOpen(false);
      selectAgent(created);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'No se pudo crear el agente.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Estudio de Agentes IA"
        description="Mapa de automatizaciones por evento del atleta, prompts versionados y simulador con datos reales."
        actions={
          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-magma px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-magma-hover"
          >
            <Plus className="h-4 w-4" />
            Nuevo agente IA
          </button>
        }
      />

      <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
          Ciclo de vida del atleta conectado a agentes
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {LIFECYCLE_STAGES.map((stage, idx) => {
            const match = agents.find((a) => a.trigger_action === stage.trigger);
            const active = selectedAgent?.trigger_action === stage.trigger;
            return (
              <div key={stage.trigger} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => match && selectAgent(match)}
                  disabled={!match}
                  className={`flex min-w-[155px] flex-col rounded-xl border px-3.5 py-2.5 text-left transition ${
                    active
                      ? 'border-magma bg-magma/12'
                      : match
                        ? 'border-border-subtle bg-bg-base hover:border-border-strong'
                        : 'border-dashed border-border-subtle bg-bg-input opacity-55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-text-primary">{stage.short}</span>
                    {match ? (
                      <span className="tabular-nums font-mono text-[10px] text-magma-soft">
                        v{match.version}
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] text-text-muted">libre</span>
                    )}
                  </div>
                  <span className="mt-1 truncate text-[11px] text-text-muted">
                    {match ? match.name : 'Sin agente asignado'}
                  </span>
                </button>
                {idx < LIFECYCLE_STAGES.length - 1 ? (
                  <ArrowRight className="h-4 w-4 shrink-0 text-text-muted" />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {isLoading ? (
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5 text-sm text-text-muted">
              Cargando agentes...
            </div>
          ) : agents.length === 0 ? (
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5 text-sm text-text-muted">
              No hay agentes configurados.
            </div>
          ) : (
            agents.map((agent) => {
              const isSelected = agent.id === selectedId;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => selectAgent(agent)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-magma bg-bg-card'
                      : 'border-border-subtle bg-bg-card/60 hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bot className={`h-4 w-4 ${isSelected ? 'text-magma' : 'text-text-muted'}`} />
                      <span className="font-semibold text-text-primary">{agent.name}</span>
                    </div>
                    <span className="tabular-nums font-mono text-xs text-text-muted">
                      v{agent.version}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-magma-soft">{agent.key}</p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-text-muted">
                    {agent.role_description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <StatusBadge variant="info">
                      {TRIGGER_ACTION_LABELS[agent.trigger_action]}
                    </StatusBadge>
                    <StatusBadge variant={agent.is_active ? 'success' : 'error'}>
                      {agent.is_active ? 'Activo' : 'Pausado'}
                    </StatusBadge>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="space-y-6 lg:col-span-8">
          {!selectedAgent || !form ? (
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-8 text-center text-sm text-text-muted">
              Selecciona o crea un agente IA para editar su prompt y probar el contexto del atleta.
            </div>
          ) : (
            <>
              <form
                onSubmit={handleSave}
                className="space-y-5 rounded-2xl border border-border-subtle bg-bg-card p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-text-primary">{selectedAgent.name}</h2>
                      <StatusBadge variant="magma">v{selectedAgent.version}</StatusBadge>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-text-muted">
                      {selectedAgent.key} · {selectedAgent.model_name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-base px-3 py-1.5 text-xs font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={(e) =>
                          setForm((prev) =>
                            prev ? { ...prev, is_active: e.target.checked } : prev,
                          )
                        }
                        className="h-3.5 w-3.5 accent-magma"
                      />
                      Activo
                    </label>
                    <button
                      type="button"
                      onClick={() => void handleDelete()}
                      className="rounded-xl border border-border-subtle p-2 text-text-muted hover:border-status-error/50 hover:text-status-error"
                      title="Eliminar agente"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {saveMessage ? (
                  <div className="flex items-center gap-2 rounded-xl border border-status-success/40 bg-status-success/10 p-3 text-sm text-status-success">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{saveMessage}</span>
                  </div>
                ) : null}

                {saveError ? (
                  <div className="rounded-xl border border-status-error/40 bg-status-error/10 p-3 text-sm text-status-error">
                    {saveError}
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      Nombre visible
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => (prev ? { ...prev, name: e.target.value } : prev))
                      }
                      className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      Acción disparadora (trigger)
                    </label>
                    <select
                      value={form.trigger_action}
                      onChange={(e) =>
                        setForm((prev) =>
                          prev
                            ? { ...prev, trigger_action: e.target.value as AgentTriggerAction }
                            : prev,
                        )
                      }
                      className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
                    >
                      {Object.entries(TRIGGER_ACTION_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                    Responsabilidad del agente
                  </label>
                  <input
                    type="text"
                    required
                    value={form.role_description}
                    onChange={(e) =>
                      setForm((prev) =>
                        prev ? { ...prev, role_description: e.target.value } : prev,
                      )
                    }
                    className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      Modelo objetivo
                    </label>
                    <input
                      type="text"
                      required
                      value={form.model_name}
                      onChange={(e) =>
                        setForm((prev) => (prev ? { ...prev, model_name: e.target.value } : prev))
                      }
                      className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      Temperatura (0.0 – 2.0)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min={0}
                      max={2}
                      required
                      value={form.temperature}
                      onChange={(e) =>
                        setForm((prev) => (prev ? { ...prev, temperature: e.target.value } : prev))
                      }
                      className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      Max tokens
                    </label>
                    <input
                      type="number"
                      min={128}
                      max={32000}
                      required
                      value={form.max_tokens}
                      onChange={(e) =>
                        setForm((prev) => (prev ? { ...prev, max_tokens: e.target.value } : prev))
                      }
                      className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-text-secondary">
                    Herramientas de contexto autorizadas
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_AGENT_TOOLS.map((tool) => {
                      const active = form.allowed_tools.includes(tool);
                      return (
                        <button
                          key={tool}
                          type="button"
                          onClick={() => toggleTool(tool, 'edit')}
                          className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                            active
                              ? 'border-magma bg-magma/15 text-magma-soft'
                              : 'border-border-subtle bg-bg-base text-text-muted hover:text-text-secondary'
                          }`}
                        >
                          {tool}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                    System Prompt (reglas invariables y personalidad)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={form.system_prompt}
                    onChange={(e) =>
                      setForm((prev) => (prev ? { ...prev, system_prompt: e.target.value } : prev))
                    }
                    className="w-full rounded-xl border border-border-subtle p-3.5 font-mono text-xs leading-relaxed text-text-primary outline-none focus:border-magma"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-medium text-text-secondary">
                      Prompt Template (instrucción con placeholders de atleta)
                    </label>
                    <span className="text-[11px] text-text-muted">
                      Clic en una variable abajo para insertarla
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    required
                    value={form.prompt_template}
                    onChange={(e) =>
                      setForm((prev) =>
                        prev ? { ...prev, prompt_template: e.target.value } : prev,
                      )
                    }
                    className="w-full rounded-xl border border-border-subtle p-3.5 font-mono text-xs leading-relaxed text-text-primary outline-none focus:border-magma"
                  />

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {AGENT_CONTEXT_VARIABLES.map((v) => (
                      <button
                        key={v.token}
                        type="button"
                        title={v.description}
                        onClick={() => appendVariable(v.token)}
                        className="rounded-md border border-border-subtle bg-bg-elevated px-2 py-1 font-mono text-[11px] text-text-secondary transition hover:border-magma/50 hover:text-magma-soft"
                      >
                        {v.token}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end border-t border-border-subtle pt-4">
                  <button
                    type="submit"
                    disabled={updateAgent.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-magma px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-magma-hover disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {updateAgent.isPending ? 'Guardando...' : 'Guardar configuración'}
                  </button>
                </div>
              </form>

              <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="flex items-center gap-2 text-base font-bold text-text-primary">
                      <Sparkles className="h-4 w-4 text-amber-fire" />
                      Simulador de Prompt con Atleta Real
                    </h3>
                    <p className="mt-0.5 text-xs text-text-muted">
                      Inyecta el perfil real de PostgreSQL en la plantilla guardada sin invocar un LLM todavía.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={previewUserId}
                      onChange={(e) => setPreviewUserId(e.target.value)}
                      className="rounded-xl border border-border-subtle px-3 py-2 text-xs text-text-primary outline-none focus:border-magma"
                    >
                      <option value="">Atleta demo por defecto</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.full_name || u.email} ({u.email})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => void handlePreview()}
                      disabled={previewAgent.isPending}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-magma/50 bg-magma/15 px-4 py-2 text-xs font-semibold text-magma-soft transition hover:bg-magma/25 disabled:opacity-60"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {previewAgent.isPending ? 'Renderizando...' : 'Previsualizar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleGeneratePlan()}
                      disabled={generatePlan.isPending}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-magma px-4 py-2 text-xs font-semibold text-white transition hover:bg-magma-hover disabled:opacity-60"
                    >
                      <Cpu className="h-3.5 w-3.5" />
                      {generatePlan.isPending ? 'Generando...' : 'Generar Plan IA'}
                    </button>
                  </div>
                </div>

                {planGenError ? (
                  <div className="mt-4 rounded-xl border border-status-error/40 bg-status-error/10 p-3 text-xs text-status-error">
                    {planGenError}
                  </div>
                ) : null}

                {generatedPlan ? (
                  <div className="mt-5 rounded-xl border border-magma/35 bg-bg-input p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-magma-soft">
                          Plan v{generatedPlan.version} · Modo: {generatedPlan.generation_mode}
                        </p>
                        <h4 className="text-sm font-bold text-text-primary">{generatedPlan.title}</h4>
                      </div>
                      <StatusBadge
                        variant={generatedPlan.status === 'needs_clearance' ? 'warning' : 'success'}
                      >
                        {generatedPlan.status === 'needs_clearance'
                          ? 'PAR-Q · Autorización médica'
                          : 'Activo'}
                      </StatusBadge>
                    </div>
                    {generatedPlan.safety_banner ? (
                      <div className="mt-3 flex items-start gap-2 rounded-lg border border-status-warning/40 bg-status-warning/10 p-2.5 text-xs text-status-warning">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{generatedPlan.safety_banner}</span>
                      </div>
                    ) : null}
                    <p className="mt-2.5 text-xs leading-relaxed text-text-secondary">
                      {generatedPlan.coach_summary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {generatedPlan.sessions.map((s) => (
                        <div
                          key={s.id}
                          className="rounded-lg border border-border-subtle bg-bg-base px-3 py-1.5 text-xs"
                        >
                          <span className="font-mono font-semibold text-magma-soft">
                            {s.weekday.toUpperCase()}
                          </span>{' '}
                          <span className="text-text-primary">{s.title}</span>{' '}
                          <span className="text-text-muted">
                            (RPE {s.target_rpe} · {s.items.length} ej.)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {previewResult ? (
                  <div className="mt-5 space-y-4">
                    <div>
                      <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        System Prompt Renderizado (v{previewResult.version})
                      </p>
                      <pre className="whitespace-pre-wrap rounded-xl border border-border-subtle bg-bg-input p-4 font-mono text-xs leading-relaxed text-text-secondary">
                        {previewResult.rendered_system_prompt}
                      </pre>
                    </div>

                    <div>
                      <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        User Prompt Renderizado
                      </p>
                      <pre className="whitespace-pre-wrap rounded-xl border border-border-subtle bg-bg-input p-4 font-mono text-xs leading-relaxed text-text-primary">
                        {previewResult.rendered_user_prompt}
                      </pre>
                    </div>

                    <div>
                      <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        Variables de contexto inyectadas
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {Object.entries(previewResult.context_variables).map(([k, v]) => (
                          <div
                            key={k}
                            className="rounded-xl border border-border-subtle bg-bg-base p-2.5"
                          >
                            <p className="font-mono text-[10px] text-magma-soft">{`{${k}}`}</p>
                            <p className="mt-0.5 line-clamp-2 text-xs text-text-secondary">{v}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="flex items-center gap-2 text-base font-bold text-text-primary">
                      <Activity className="h-4 w-4 text-magma-soft" />
                      Historial de Ejecuciones IA
                    </h3>
                    <p className="mt-0.5 text-xs text-text-muted">
                      Auditoría en tiempo real de llamadas a Gemini / fallback, tokens, latencia y guardrails aplicados.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-text-secondary">
                    <input
                      type="checkbox"
                      checked={logsFilterByAgent}
                      onChange={(e) => setLogsFilterByAgent(e.target.checked)}
                      className="accent-magma"
                    />
                    Solo {selectedAgent.key}
                  </label>
                </div>

                {isLogsLoading ? (
                  <p className="mt-4 text-xs text-text-muted">Cargando historial...</p>
                ) : logs.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-border-subtle bg-bg-base p-4 text-xs text-text-muted">
                    Todavía no hay ejecuciones registradas. Genera un plan desde la app o con «Generar Plan IA».
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {logs.map((log) => {
                      const isExpanded = expandedLogId === log.id;
                      return (
                        <div
                          key={log.id}
                          className="rounded-xl border border-border-subtle bg-bg-base p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusBadge
                                variant={
                                  log.status === 'success'
                                    ? 'success'
                                    : log.status === 'fallback'
                                      ? 'warning'
                                      : 'error'
                                }
                              >
                                {log.provider} · {log.status}
                              </StatusBadge>
                              <span className="font-mono text-xs font-semibold text-text-primary">
                                {log.agent_key} v{log.agent_version}
                              </span>
                              <span className="text-xs text-text-secondary">
                                {log.user_email ?? log.user_id}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-text-muted">
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Clock className="h-3.5 w-3.5" />
                                {log.latency_ms} ms
                              </span>
                              {log.input_tokens != null ? (
                                <span className="font-mono">
                                  {log.input_tokens} in / {log.output_tokens ?? 0} out
                                </span>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                className="font-semibold text-magma-soft hover:underline"
                              >
                                {isExpanded ? 'Ocultar JSON' : 'Ver detalle'}
                              </button>
                            </div>
                          </div>
                          {log.error_message ? (
                            <p className="mt-2 font-mono text-[11px] text-status-warning">
                              Nota: {log.error_message}
                            </p>
                          ) : null}
                          {isExpanded ? (
                            <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-border-subtle bg-bg-input p-3 font-mono text-[11px] text-text-secondary">
                              {JSON.stringify(
                                {
                                  model: log.model_name,
                                  created_at: log.created_at,
                                  output_snapshot: log.output_snapshot,
                                },
                                null,
                                2,
                              )}
                            </pre>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Crear Agente IA"
        subtitle="Puedes partir de una plantilla estándar o definir un flujo personalizado."
      >
        <div className="mb-4 flex flex-wrap gap-2">
          {AI_AGENT_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() =>
                setCreateForm({
                  key: preset.key,
                  name: preset.name,
                  role_description: preset.role_description,
                  trigger_action: preset.trigger_action,
                  model_name: preset.model_name,
                  temperature: String(preset.temperature),
                  max_tokens: String(preset.max_tokens),
                  allowed_tools: preset.allowed_tools,
                  system_prompt: preset.system_prompt,
                  prompt_template: preset.prompt_template,
                  is_active: true,
                })
              }
              className="rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary hover:border-magma/50 hover:text-text-primary"
            >
              Plantilla: {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError ? (
            <div className="rounded-xl border border-status-error/40 bg-status-error/10 p-3 text-sm text-status-error">
              {createError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Clave única (snake_case) *
              </label>
              <input
                type="text"
                required
                value={createForm.key}
                onChange={(e) => setCreateForm((p) => ({ ...p, key: e.target.value }))}
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Nombre del agente *
              </label>
              <input
                type="text"
                required
                value={createForm.name}
                onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Acción disparadora
              </label>
              <select
                value={createForm.trigger_action}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    trigger_action: e.target.value as AgentTriggerAction,
                  }))
                }
                className="w-full rounded-xl border border-border-subtle px-3 py-2 text-sm text-text-primary outline-none focus:border-magma"
              >
                {Object.entries(TRIGGER_ACTION_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">Modelo</label>
              <input
                type="text"
                required
                value={createForm.model_name}
                onChange={(e) => setCreateForm((p) => ({ ...p, model_name: e.target.value }))}
                className="w-full rounded-xl border border-border-subtle px-3.5 py-2 font-mono text-sm text-text-primary outline-none focus:border-magma"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Descripción del rol *
            </label>
            <input
              type="text"
              required
              value={createForm.role_description}
              onChange={(e) => setCreateForm((p) => ({ ...p, role_description: e.target.value }))}
              className="w-full rounded-xl border border-border-subtle px-3.5 py-2 text-sm text-text-primary outline-none focus:border-magma"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              System Prompt *
            </label>
            <textarea
              rows={3}
              required
              value={createForm.system_prompt}
              onChange={(e) => setCreateForm((p) => ({ ...p, system_prompt: e.target.value }))}
              className="w-full rounded-xl border border-border-subtle p-3 font-mono text-xs text-text-primary outline-none focus:border-magma"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Prompt Template *
            </label>
            <textarea
              rows={3}
              required
              value={createForm.prompt_template}
              onChange={(e) => setCreateForm((p) => ({ ...p, prompt_template: e.target.value }))}
              className="w-full rounded-xl border border-border-subtle p-3 font-mono text-xs text-text-primary outline-none focus:border-magma"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-medium text-text-secondary hover:bg-bg-elevated"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createAgent.isPending}
              className="rounded-xl bg-magma px-5 py-2 text-sm font-semibold text-white transition hover:bg-magma-hover disabled:opacity-60"
            >
              Crear agente
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
