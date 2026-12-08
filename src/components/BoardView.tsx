import React, { useState } from 'react';
import {
  ExportFormat,
  SHIFTS,
  ShiftName,
  StaffMember,
  TEAMS,
  TeamName,
  resolveTeamLeader,
} from '../types/roster';
import { downloadCsvReport, downloadPngReport, getFilteredStaff, triggerPdfPrint } from '../utils/exportReport';
import { CrestAvatar } from './CrestAvatar';

interface BoardViewProps {
  staff: StaffMember[];
  activeShift: ShiftName;
  isAdmin: boolean;
  onToggleRole: () => void;
  onSelectShift: (shift: ShiftName) => void;
  onSaveStaff: (entry: Omit<StaffMember, 'id'> & { id?: number }) => void;
  onDeleteStaff: (id: number) => void;
  onOpenFullStaffForm: (mode: 'new' | 'edit', personId?: number) => void;
  onOpenFullExport: () => void;
  onOpenOverview: () => void;
  onLogout: () => void;
  onShowToast: (message: string) => void;
}

export function BoardView({
  staff,
  activeShift,
  isAdmin,
  onToggleRole,
  onSelectShift,
  onSaveStaff,
  onDeleteStaff,
  onOpenFullStaffForm,
  onOpenFullExport,
  onOpenOverview,
  onLogout,
  onShowToast,
}: BoardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTeamFilter, setActiveTeamFilter] = useState<'Todas' | TeamName>('Todas');

  // Quick Edit/Move Modal State
  const [editingModalOpen, setEditingModalOpen] = useState(false);
  const [modalId, setModalId] = useState<number | null>(null);
  const [modalName, setModalName] = useState('');
  const [modalShift, setModalShift] = useState<ShiftName>(activeShift);
  const [modalTeam, setModalTeam] = useState<TeamName>('OTM');
  const [modalIsLeader, setModalIsLeader] = useState(false);

  // Quick Export Modal State
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [quickExportShift, setQuickExportShift] = useState<'Todos' | ShiftName>('Todos');
  const [quickExportTeam, setQuickExportTeam] = useState<'Todas' | TeamName>('Todas');
  const [quickExportFormat, setQuickExportFormat] = useState<ExportFormat>('PDF');

  const queryNormalized = searchQuery.trim().toLowerCase();
  const shiftItems = staff.filter((p) => p.shift === activeShift);

  const mobileFiltered = shiftItems.filter((p) => {
    const matchTeam = activeTeamFilter === 'Todas' || p.team === activeTeamFilter;
    const matchQuery = !queryNormalized || p.name.toLowerCase().includes(queryNormalized);
    return matchTeam && matchQuery;
  });

  const openQuickStaffModal = (person?: StaffMember) => {
    if (person) {
      const teamMembers = staff.filter((p) => p.shift === person.shift && p.team === person.team);
      const leader = resolveTeamLeader(teamMembers);
      setModalId(person.id);
      setModalName(person.name);
      setModalShift(person.shift);
      setModalTeam(person.team);
      setModalIsLeader(Boolean(leader && leader.id === person.id));
    } else {
      setModalId(null);
      setModalName('');
      setModalShift(activeShift);
      setModalTeam(activeTeamFilter === 'Todas' ? 'OTM' : activeTeamFilter);
      setModalIsLeader(false);
    }
    setEditingModalOpen(true);
  };

  const handleQuickSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = modalName.trim();
    if (!trimmed) return;
    onSaveStaff({
      id: modalId ?? undefined,
      name: trimmed,
      shift: modalShift,
      team: modalTeam,
      isLeader: modalIsLeader,
    });
    setEditingModalOpen(false);
    onSelectShift(modalShift);
  };

  const handleQuickDelete = () => {
    if (modalId === null) return;
    onDeleteStaff(modalId);
    setEditingModalOpen(false);
  };

  const quickExportCount = getFilteredStaff(staff, quickExportShift, quickExportTeam).length;

  const handleQuickExportConfirm = () => {
    if (quickExportFormat === 'CSV') {
      downloadCsvReport(staff, quickExportShift, quickExportTeam);
    } else if (quickExportFormat === 'PNG') {
      downloadPngReport(staff, quickExportShift, quickExportTeam);
    } else {
      setExportModalOpen(false);
      onOpenFullExport();
      setTimeout(() => triggerPdfPrint(), 150);
      onShowToast(`Relatório PDF preparado (${quickExportShift} · ${quickExportTeam}).`);
      return;
    }
    setExportModalOpen(false);
    onShowToast(`Relatório ${quickExportFormat} gerado (${quickExportShift} · ${quickExportTeam}).`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface pb-24">
      {/* Cabeçalho Responsivo */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin md:px-gutter-xl py-gutter-md">
        <div className="max-w-md md:max-w-7xl mx-auto flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
          <div className="flex items-center gap-gutter-md min-w-0">
            <CrestAvatar sizeClass="w-10 h-10 md:w-11 md:h-11" />
            <div className="flex flex-col min-w-0">
              <h1 className="font-headline text-title-md md:text-headline-md text-light-on-surface leading-tight truncate">
                Hospital de Orange
              </h1>
              <p className="font-label text-label-md text-light-on-surface-variant md:hidden truncate">
                Escala e Efetivo
              </p>
              <p className="hidden md:block font-label text-label-md text-light-on-surface-variant truncate">
                Escala e Separação de Efetivo
              </p>
            </div>
          </div>

          {/* Barra de Ações Globais */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onOpenOverview}
              className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                schedule
              </span>
              <span className="font-label text-label-md">Visão Geral</span>
            </button>

            <button
              type="button"
              onClick={onToggleRole}
              aria-label="Alternar modo de acesso entre Responsável e Leitura"
              className={
                isAdmin
                  ? 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary whitespace-nowrap shrink-0 cursor-pointer'
                  : 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-surface-container-high text-light-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0 cursor-pointer'
              }
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                {isAdmin ? 'admin_panel_settings' : 'visibility'}
              </span>
              <span className="font-label text-label-md">{isAdmin ? 'Admin' : 'Leitura'}</span>
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={onOpenFullExport}
                  className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    download
                  </span>
                  <span className="font-label text-label-lg">Exportar</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenFullStaffForm('new')}
                  className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    person_add
                  </span>
                  <span className="font-label text-label-lg">Cadastrar efetivo</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onLogout}
              aria-label="Sair para tela de login"
              title="Voltar ao login"
              className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface transition-colors duration-state-change shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-md md:max-w-7xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Aviso de Modo Leitura */}
        {!isAdmin && (
          <div className="rounded-md bg-light-surface-container-high border border-light-outline-variant px-gutter-md md:px-gutter-lg py-gutter-sm flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
              visibility
            </span>
            <p className="font-body text-body-md text-light-on-surface">
              Modo leitura ativo — visualização sem permissão de edição, cadastro ou exportação.
            </p>
          </div>
        )}

        {/* MOBILE: Cartão de Resumo Geral do Plantão */}
        <section aria-label="Resumo do efetivo" className="md:hidden">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Efetivo total alocado
                </span>
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-headline text-display-lg-mobile tabular-nums text-light-on-surface">
                    {staff.length}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    profissionais em 4 turnos
                  </span>
                </div>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setExportModalOpen(true)}
                  aria-label="Exportar relatório rápido"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary hover:bg-light-surface-container-high transition-colors duration-state-change shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    ios_share
                  </span>
                </button>
              )}
            </div>

            <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Distribuição — {activeShift}
                </span>
                <span className="font-mono text-mono-md tabular-nums text-light-primary">
                  {shiftItems.length} ativos
                </span>
              </div>
              <div className="grid grid-cols-5 gap-gutter-xs pt-gutter-xs">
                {TEAMS.map((team) => {
                  const count = shiftItems.filter((p) => p.team === team).length;
                  return (
                    <button
                      key={team}
                      type="button"
                      onClick={() => setActiveTeamFilter(team)}
                      className={`rounded-sm p-gutter-xs flex flex-col items-center gap-gutter-xs transition-colors duration-state-change cursor-pointer ${
                        activeTeamFilter === team
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-surface-container-low hover:bg-light-surface-container-high'
                      }`}
                    >
                      <span
                        className={`font-label text-label-md ${
                          activeTeamFilter === team
                            ? 'text-light-on-primary-container'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {team}
                      </span>
                      <span
                        className={`font-mono text-mono-md tabular-nums ${
                          activeTeamFilter === team
                            ? 'text-light-on-primary-container'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </article>
        </section>

        {/* Barra de Controle: Turnos + Busca + Total */}
        <section
          aria-label="Controles de turno e busca"
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md md:gap-gutter-lg"
        >
          <div className="w-full md:max-w-lg">
            <div
              role="tablist"
              aria-label="Turnos da escala"
              className="grid grid-cols-4 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container"
            >
              {SHIFTS.map((s) => {
                const selected = activeShift === s.name;
                return (
                  <button
                    key={s.name}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => onSelectShift(s.name)}
                    className={
                      selected
                        ? 'py-gutter-sm px-gutter-xs md:px-gutter-md rounded-sm bg-light-surface-container-lowest text-light-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap cursor-pointer'
                        : 'py-gutter-sm px-gutter-xs md:px-gutter-md rounded-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap cursor-pointer'
                    }
                  >
                    <span className="font-label text-label-md md:text-label-lg">{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MOBILE: Chips de Equipe */}
          <div className="flex md:hidden items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-gutter-xs">
            {(['Todas', ...TEAMS] as const).map((team) => {
              const count =
                team === 'Todas'
                  ? shiftItems.length
                  : shiftItems.filter((p) => p.team === team).length;
              const selected = activeTeamFilter === team;
              return (
                <button
                  key={team}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveTeamFilter(team)}
                  className={
                    selected
                      ? 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary transition-colors duration-state-change shrink-0 whitespace-nowrap cursor-pointer'
                      : 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change shrink-0 whitespace-nowrap cursor-pointer'
                  }
                >
                  <span className="font-label text-label-md">
                    {team} ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Busca + Contador Desktop */}
          <div className="flex items-center gap-gutter-md">
            <div className="relative w-full md:w-72">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nome..."
                aria-label="Buscar efetivo"
                className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="hidden md:flex px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant items-center gap-gutter-sm shrink-0">
              <span className="font-label text-label-md text-light-on-surface-variant">No turno</span>
              <span className="font-mono text-mono-md tabular-nums text-light-primary">
                {shiftItems.length} ativos
              </span>
            </div>
          </div>
        </section>

        {/* DESKTOP: Quadro das 5 Equipes */}
        <section
          aria-label="Distribuição nas 5 equipes"
          className="hidden md:grid grid-cols-5 items-stretch gap-gutter-md"
        >
          {TEAMS.map((team) => {
            const allTeamMembers = shiftItems.filter((p) => p.team === team);
            const leader = resolveTeamLeader(allTeamMembers);
            const visibleMembers = allTeamMembers.filter(
              (p) => !queryNormalized || p.name.toLowerCase().includes(queryNormalized),
            );

            return (
              <div
                key={team}
                className="h-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
              >
                <header className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-label text-label-lg px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container text-light-on-primary-container">
                      {team}
                    </span>
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                      {allTeamMembers.length}
                    </span>
                  </div>
                  <span className="font-label text-label-md text-light-on-surface truncate">
                    Líder: {leader ? leader.name : 'Não definido'}
                  </span>
                </header>

                <div className="flex flex-col gap-gutter-sm flex-1">
                  {visibleMembers.length > 0 ? (
                    visibleMembers.map((person) => {
                      const isThisLeader = leader && leader.id === person.id;
                      return (
                        <article
                          key={person.id}
                          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
                        >
                          <div className="flex flex-col gap-gutter-xs">
                            {isThisLeader && (
                              <span className="self-start font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
                                Líder
                              </span>
                            )}
                            <h3 className="font-title text-body-md text-light-on-surface leading-snug">
                              {person.name}
                            </h3>
                          </div>

                          {isAdmin && (
                            <div className="flex justify-end pt-gutter-xs border-t border-light-outline-variant">
                              <button
                                type="button"
                                onClick={() => openQuickStaffModal(person)}
                                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                                  edit
                                </span>
                                <span className="font-label text-label-md">Editar / Mover</span>
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })
                  ) : (
                    <div className="p-gutter-md rounded-md bg-light-surface-container-lowest/60 border border-light-outline-variant/60 text-center">
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Sem registros
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* MOBILE: Lista de Efetivo */}
        <section aria-label="Profissionais escalados" className="flex md:hidden flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">Efetivo escalado</h2>
            <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
              {mobileFiltered.length} {mobileFiltered.length === 1 ? 'pessoa' : 'pessoas'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {mobileFiltered.length === 0 ? (
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-headline-lg text-light-on-surface-variant" aria-hidden="true">
                  group_off
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Nenhum profissional encontrado neste filtro.
                </p>
              </div>
            ) : (
              mobileFiltered.map((person) => {
                const teamMembers = staff.filter(
                  (p) => p.shift === person.shift && p.team === person.team,
                );
                const teamLeader = resolveTeamLeader(teamMembers);
                const isThisLeader = teamLeader && teamLeader.id === person.id;

                return (
                  <article
                    key={person.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {person.name}
                      </h3>
                      {isThisLeader && (
                        <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
                          Líder
                        </span>
                      )}
                    </header>

                    <footer className="flex items-center justify-between gap-gutter-sm flex-wrap pt-gutter-sm border-t border-light-outline-variant">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container text-light-on-primary-container">
                          {person.team}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          {teamLeader ? `Líder: ${teamLeader.name}` : person.shift}
                        </span>
                      </div>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => openQuickStaffModal(person)}
                          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                            edit
                          </span>
                          <span className="font-label text-label-md">Editar / Mover</span>
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </main>

      {/* MOBILE: Barra Inferior Fixa (Ações do Admin) */}
      {isAdmin && (
        <footer className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-gutter-md">
          <div className="max-w-md mx-auto flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onOpenFullExport}
              className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span className="font-label text-label-lg">Exportar</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenFullStaffForm('new')}
              className="flex-[1.4] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                person_add
              </span>
              <span className="font-label text-label-lg">Cadastrar efetivo</span>
            </button>
          </div>
        </footer>
      )}

      {/* Modal: Cadastro / Edição Rápida */}
      {editingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-modal-title"
          className="fixed inset-0 z-30 bg-light-on-surface/50 flex items-center justify-center p-gutter-lg"
        >
          <form
            onSubmit={handleQuickSave}
            className="w-full max-w-md rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant flex flex-col shadow-xl"
          >
            <header className="flex items-start justify-between gap-gutter-md p-gutter-lg border-b border-light-outline-variant">
              <div className="flex flex-col gap-gutter-xs">
                <h2 id="staff-modal-title" className="font-title text-title-lg text-light-on-surface">
                  {modalId ? 'Editar ou mover efetivo' : 'Cadastrar efetivo'}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Informe nome, turno e equipe do profissional.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingModalOpen(false)}
                aria-label="Fechar janela"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="modal-field-name" className="font-label text-label-md text-light-on-surface">
                  Nome completo
                </label>
                <input
                  id="modal-field-name"
                  type="text"
                  required
                  value={modalName}
                  onChange={(e) => setModalName(e.target.value)}
                  placeholder="Ex.: Dra. Mariana Costa"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="modal-field-shift" className="font-label text-label-md text-light-on-surface">
                    Turno
                  </label>
                  <select
                    id="modal-field-shift"
                    value={modalShift}
                    onChange={(e) => setModalShift(e.target.value as ShiftName)}
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    {SHIFTS.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="modal-field-team" className="font-label text-label-md text-light-on-surface">
                    Equipe
                  </label>
                  <select
                    id="modal-field-team"
                    value={modalTeam}
                    onChange={(e) => setModalTeam(e.target.value as TeamName)}
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    {TEAMS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-gutter-sm pt-gutter-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={modalIsLeader}
                  onChange={(e) => setModalIsLeader(e.target.checked)}
                  className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  Definir como líder da equipe neste turno
                </span>
              </label>

              {modalId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingModalOpen(false);
                    onOpenFullStaffForm('edit', modalId);
                  }}
                  className="self-start font-label text-label-md text-light-primary hover:underline cursor-pointer"
                >
                  Abrir tela completa de edição →
                </button>
              )}
            </div>

            <footer className="flex items-center justify-between gap-gutter-sm p-gutter-lg border-t border-light-outline-variant">
              {modalId !== null && (
                <button
                  type="button"
                  onClick={handleQuickDelete}
                  className="px-gutter-md py-gutter-sm rounded-full bg-light-error-container text-light-on-error-container hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <span className="font-label text-label-lg">Remover</span>
                </button>
              )}
              <div className="flex items-center gap-gutter-sm ml-auto">
                <button
                  type="button"
                  onClick={() => setEditingModalOpen(false)}
                  className="px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                >
                  <span className="font-label text-label-lg">Cancelar</span>
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
                >
                  <span className="font-label text-label-lg">Salvar</span>
                </button>
              </div>
            </footer>
          </form>
        </div>
      )}

      {/* Modal: Exportação Rápida */}
      {exportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-modal-title"
          className="fixed inset-0 z-30 bg-light-on-surface/50 flex items-center justify-center p-gutter-lg"
        >
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant flex flex-col shadow-xl">
            <header className="flex items-start justify-between gap-gutter-md p-gutter-lg border-b border-light-outline-variant">
              <div className="flex flex-col gap-gutter-xs">
                <h2 id="export-modal-title" className="font-title text-title-lg text-light-on-surface">
                  Exportar relatório
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Filtre por turno, equipe ou exporte toda a escala.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                aria-label="Fechar janela"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="quick-export-shift" className="font-label text-label-md text-light-on-surface">
                    Turno
                  </label>
                  <select
                    id="quick-export-shift"
                    value={quickExportShift}
                    onChange={(e) => setQuickExportShift(e.target.value as 'Todos' | ShiftName)}
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                  >
                    <option value="Todos">Todos os turnos</option>
                    {SHIFTS.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="quick-export-team" className="font-label text-label-md text-light-on-surface">
                    Equipe
                  </label>
                  <select
                    id="quick-export-team"
                    value={quickExportTeam}
                    onChange={(e) => setQuickExportTeam(e.target.value as 'Todas' | TeamName)}
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                  >
                    <option value="Todas">Todas as equipes</option>
                    {TEAMS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-gutter-xs">
                {(
                  [
                    { id: 'PDF', label: 'PDF' },
                    { id: 'CSV', label: 'Excel / CSV' },
                    { id: 'PNG', label: 'Imagem' },
                  ] as const
                ).map((fmt) => {
                  const active = quickExportFormat === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setQuickExportFormat(fmt.id)}
                      className={
                        active
                          ? 'py-gutter-sm px-gutter-xs rounded-md border border-light-primary bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer'
                          : 'py-gutter-sm px-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md cursor-pointer'
                      }
                    >
                      {fmt.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Registros incluídos
                </span>
                <span className="font-mono text-mono-md tabular-nums text-light-primary">
                  {quickExportCount} {quickExportCount === 1 ? 'profissional' : 'profissionais'}
                </span>
              </div>
            </div>

            <footer className="flex items-center justify-end gap-gutter-sm p-gutter-lg border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant whitespace-nowrap cursor-pointer"
              >
                <span className="font-label text-label-lg">Cancelar</span>
              </button>
              <button
                type="button"
                onClick={handleQuickExportConfirm}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span className="font-label text-label-lg">Gerar arquivo</span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
