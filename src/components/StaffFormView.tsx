import React, { useEffect, useState } from 'react';
import { SHIFTS, ShiftName, StaffMember, TEAMS, TeamName, resolveTeamLeader } from '../types/roster';
import { CrestAvatar } from './CrestAvatar';

interface StaffFormViewProps {
  staff: StaffMember[];
  initialMode: 'new' | 'edit';
  initialPersonId?: number;
  defaultShift: ShiftName;
  onSaveStaff: (entry: Omit<StaffMember, 'id'> & { id?: number }) => number;
  onDeleteStaff: (id: number) => void;
  onBack: () => void;
}

export function StaffFormView({
  staff,
  initialMode,
  initialPersonId,
  defaultShift,
  onSaveStaff,
  onDeleteStaff,
  onBack,
}: StaffFormViewProps) {
  const [mode, setMode] = useState<'new' | 'edit'>(initialMode);
  const [editingId, setEditingId] = useState<number | null>(
    initialMode === 'edit' ? (initialPersonId ?? staff[0]?.id ?? null) : null,
  );
  const [name, setName] = useState('');
  const [selectedShift, setSelectedShift] = useState<ShiftName>(defaultShift);
  const [selectedTeam, setSelectedTeam] = useState<TeamName>('OTM');
  const [isLeader, setIsLeader] = useState(false);

  useEffect(() => {
    if (mode === 'edit') {
      const targetId = editingId ?? staff[0]?.id ?? null;
      const person = staff.find((p) => p.id === targetId);
      if (person) {
        setEditingId(person.id);
        setName(person.name);
        setSelectedShift(person.shift);
        setSelectedTeam(person.team);
        setIsLeader(Boolean(person.isLeader));
      } else {
        setMode('new');
        setEditingId(null);
        setName('');
        setSelectedShift(defaultShift);
        setSelectedTeam('OTM');
        setIsLeader(false);
      }
    } else {
      setEditingId(null);
      setName('');
      setSelectedShift(defaultShift);
      setSelectedTeam('OTM');
      setIsLeader(false);
    }
  }, [mode, initialPersonId]);

  const handleSelectExisting = (id: number) => {
    const person = staff.find((p) => p.id === id);
    if (!person) return;
    setEditingId(person.id);
    setName(person.name);
    setSelectedShift(person.shift);
    setSelectedTeam(person.team);
    setIsLeader(Boolean(person.isLeader));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const savedId = onSaveStaff({
      id: mode === 'edit' && editingId !== null ? editingId : undefined,
      name: trimmed,
      shift: selectedShift,
      team: selectedTeam,
      isLeader,
    });
    if (mode === 'new') {
      setName('');
      setIsLeader(false);
    } else {
      setEditingId(savedId);
    }
  };

  const handleRemove = () => {
    if (editingId === null) return;
    const remaining = staff.filter((p) => p.id !== editingId);
    onDeleteStaff(editingId);
    if (remaining.length > 0) {
      handleSelectExisting(remaining[0].id);
    } else {
      setMode('new');
    }
  };

  const previewMembers = staff.filter((p) => p.shift === selectedShift && p.team === selectedTeam);
  const previewLeader = resolveTeamLeader(previewMembers);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface pb-24">
      {/* Cabeçalho Contextual */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin md:px-gutter-xl py-gutter-md">
        <div className="max-w-md md:max-w-6xl mx-auto flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar ao painel da escala"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <div className="hidden md:block">
              <CrestAvatar sizeClass="w-10 h-10" />
            </div>
            <div className="flex flex-col min-w-0">
              <h1 className="font-headline text-title-md md:text-headline-md text-light-on-surface leading-tight truncate">
                <span className="md:hidden">Cadastro e Edição</span>
                <span className="hidden md:inline">Cadastro e Edição de Efetivo</span>
              </h1>
              <p className="font-label text-label-md text-light-on-surface-variant truncate">
                <span className="md:hidden">Hospital de Orange</span>
                <span className="hidden md:inline">Hospital de Orange · Gestão de Turnos e Equipes</span>
              </p>
            </div>
          </div>

          <div className="md:hidden">
            <CrestAvatar sizeClass="w-9 h-9" />
          </div>

          <span className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              admin_panel_settings
            </span>
            <span className="font-label text-label-md">Admin</span>
          </span>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-md md:max-w-6xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-lg md:py-gutter-xl flex flex-col md:grid md:grid-cols-12 gap-gutter-lg md:gap-gutter-xl items-start">
        {/* Coluna Esquerda: Formulário */}
        <section className="w-full md:col-span-7 flex flex-col gap-gutter-lg">
          <div
            role="tablist"
            aria-label="Modo de operação"
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'new'}
              onClick={() => setMode('new')}
              className={
                mode === 'new'
                  ? 'py-gutter-sm px-gutter-md rounded-sm bg-light-surface-container-lowest text-light-primary transition-colors duration-state-change flex items-center justify-center gap-gutter-xs whitespace-nowrap cursor-pointer'
                  : 'py-gutter-sm px-gutter-md rounded-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change flex items-center justify-center gap-gutter-xs whitespace-nowrap cursor-pointer'
              }
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                person_add
              </span>
              <span className="font-label text-label-md md:text-label-lg">Novo efetivo</span>
            </button>

            <button
              role="tab"
              type="button"
              aria-selected={mode === 'edit'}
              onClick={() => setMode('edit')}
              className={
                mode === 'edit'
                  ? 'py-gutter-sm px-gutter-md rounded-sm bg-light-surface-container-lowest text-light-primary transition-colors duration-state-change flex items-center justify-center gap-gutter-xs whitespace-nowrap cursor-pointer'
                  : 'py-gutter-sm px-gutter-md rounded-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change flex items-center justify-center gap-gutter-xs whitespace-nowrap cursor-pointer'
              }
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                edit
              </span>
              <span className="font-label text-label-md md:text-label-lg">Editar / Mover</span>
            </button>
          </div>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
            <form id="roster-form" onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
              {mode === 'edit' && (
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="existing-select" className="font-label text-label-md text-light-on-surface">
                    Selecionar profissional na escala
                  </label>
                  <select
                    id="existing-select"
                    value={editingId ?? ''}
                    onChange={(e) => handleSelectExisting(Number(e.target.value))}
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    {staff.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.team} · {p.shift})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="person-name" className="font-title text-title-md text-light-on-surface">
                  Nome completo
                </label>
                <p className="font-body text-body-md text-light-on-surface-variant md:hidden">
                  Informe o nome como será exibido na escala e nos relatórios.
                </p>
                <input
                  id="person-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Dra. Camila Ferreira"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-md font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface">Turno de atuação</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-sm">
                  {SHIFTS.map((s) => {
                    const active = selectedShift === s.name;
                    return (
                      <button
                        key={s.name}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedShift(s.name)}
                        className={
                          active
                            ? 'p-gutter-md rounded-md border border-light-primary bg-light-surface-container-low text-light-primary text-left flex flex-col gap-gutter-xs transition-colors duration-state-change cursor-pointer'
                            : 'p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low text-left flex flex-col gap-gutter-xs transition-colors duration-state-change cursor-pointer'
                        }
                      >
                        <span className="font-label text-label-lg">{s.name}</span>
                        <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                          {s.hours}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface">Equipe</h2>
                <div className="flex flex-wrap gap-gutter-sm">
                  {TEAMS.map((t) => {
                    const active = selectedTeam === t;
                    const count = staff.filter(
                      (p) => p.shift === selectedShift && p.team === t,
                    ).length;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTeam(t)}
                        className={
                          active
                            ? 'px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary transition-colors duration-state-change whitespace-nowrap cursor-pointer'
                            : 'px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap cursor-pointer'
                        }
                      >
                        <span className="font-label text-label-md">
                          {t} ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant md:border-t-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isLeader}
                    onChange={(e) => setIsLeader(e.target.checked)}
                    className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-md text-light-on-surface">
                    Definir como líder desta equipe no turno
                  </span>
                </label>
              </div>

              {/* Botão Remover no Mobile */}
              {mode === 'edit' && editingId !== null && (
                <div className="md:hidden">
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-error-container text-light-on-error-container hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      person_remove
                    </span>
                    <span className="font-label text-label-lg">Remover profissional da escala</span>
                  </button>
                </div>
              )}

              {/* Rodapé Ações Desktop */}
              <div className="hidden md:flex items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                {mode === 'edit' && editingId !== null && (
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="px-gutter-lg py-gutter-md rounded-full bg-light-error-container text-light-on-error-container hover:opacity-90 whitespace-nowrap cursor-pointer"
                  >
                    <span className="font-label text-label-lg">Remover profissional</span>
                  </button>
                )}

                <div className="flex items-center gap-gutter-sm ml-auto">
                  <button
                    type="button"
                    onClick={onBack}
                    className="px-gutter-lg py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                  >
                    <span className="font-label text-label-lg">Cancelar</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      check
                    </span>
                    <span className="font-label text-label-lg">
                      {mode === 'new' ? 'Cadastrar na escala' : 'Salvar alterações'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </article>
        </section>

        {/* Coluna Direita (Desktop): Resumo ao Vivo da Equipe e Líder */}
        <aside className="hidden md:flex md:col-span-5 flex-col gap-gutter-md w-full">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm flex-wrap">
                <span className="font-label text-label-lg px-gutter-md py-gutter-xs rounded-sm bg-light-primary-container text-light-on-primary-container">
                  {selectedTeam}
                </span>
                <span className="font-label text-label-md text-light-on-surface">
                  {previewLeader ? `Líder: ${previewLeader.name}` : 'Sem líder'}
                </span>
              </div>
              <span className="font-mono text-mono-md tabular-nums text-light-primary shrink-0">
                {selectedShift}
              </span>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant">
              Integrantes atualmente alocados neste recorte:
            </p>

            <ul className="flex flex-col gap-gutter-xs">
              {previewMembers.length > 0 ? (
                previewMembers.map((m) => {
                  const isThisLeader = previewLeader && previewLeader.id === m.id;
                  return (
                    <li
                      key={m.id}
                      className="py-gutter-sm px-gutter-md rounded-sm bg-light-surface-container-low flex items-center justify-between gap-gutter-sm"
                    >
                      <span className="font-body text-body-md text-light-on-surface">{m.name}</span>
                      {isThisLeader && (
                        <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
                          Líder
                        </span>
                      )}
                    </li>
                  );
                })
              ) : (
                <li className="py-gutter-sm px-gutter-md rounded-sm bg-light-surface-container-low">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Nenhum profissional neste recorte.
                  </span>
                </li>
              )}
            </ul>
          </article>
        </aside>
      </main>

      {/* MOBILE: Barra Inferior Fixa */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-gutter-md">
        <div className="max-w-md mx-auto flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap cursor-pointer"
          >
            <span className="font-label text-label-lg">Cancelar</span>
          </button>

          <button
            type="submit"
            form="roster-form"
            className="flex-[1.5] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check
            </span>
            <span className="font-label text-label-lg">
              {mode === 'new' ? 'Cadastrar na escala' : 'Salvar alterações'}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
