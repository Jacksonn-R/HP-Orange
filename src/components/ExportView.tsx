import { useState } from 'react';
import {
  ExportFormat,
  SHIFTS,
  ShiftName,
  StaffMember,
  TEAMS,
  TeamName,
  resolveTeamLeader,
} from '../types/roster';
import {
  downloadCsvReport,
  downloadPngReport,
  getFilteredStaff,
  triggerPdfPrint,
} from '../utils/exportReport';
import { CrestAvatar } from './CrestAvatar';

interface ExportViewProps {
  staff: StaffMember[];
  initialShift: 'Todos' | ShiftName;
  onBack: () => void;
  onShowToast: (message: string) => void;
}

const SHIFT_FILTERS: ('Todos' | ShiftName)[] = ['Todos', ...SHIFTS.map((s) => s.name)];
const TEAM_FILTERS: ('Todas' | TeamName)[] = ['Todas', ...TEAMS];
const FORMAT_OPTIONS: { id: ExportFormat; label: string; mobileLabel: string; icon: string }[] = [
  { id: 'PDF', label: 'PDF', mobileLabel: 'PDF', icon: 'picture_as_pdf' },
  { id: 'CSV', label: 'CSV', mobileLabel: 'Excel / CSV', icon: 'table_view' },
  { id: 'PNG', label: 'Imagem', mobileLabel: 'Imagem', icon: 'image' },
];

export function ExportView({ staff, initialShift, onBack, onShowToast }: ExportViewProps) {
  const [selectedShift, setSelectedShift] = useState<'Todos' | ShiftName>(initialShift);
  const [selectedTeam, setSelectedTeam] = useState<'Todas' | TeamName>('Todas');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('PDF');

  const filtered = getFilteredStaff(staff, selectedShift, selectedTeam);
  const shiftsToRender = selectedShift === 'Todos' ? SHIFTS.map((s) => s.name) : [selectedShift];
  const teamsToRender = selectedTeam === 'Todas' ? TEAMS : [selectedTeam];

  const blocks: { key: string; shift: ShiftName; team: TeamName; leaderName: string; members: StaffMember[] }[] = [];
  shiftsToRender.forEach((sh) => {
    teamsToRender.forEach((tm) => {
      const members = filtered.filter((p) => p.shift === sh && p.team === tm);
      if (members.length === 0) return;
      const leader = resolveTeamLeader(members);
      blocks.push({
        key: `${sh}-${tm}`,
        shift: sh,
        team: tm,
        leaderName: leader ? leader.name : 'Não definido',
        members,
      });
    });
  });

  const handleGenerateReport = () => {
    if (selectedFormat === 'CSV') {
      downloadCsvReport(staff, selectedShift, selectedTeam);
    } else if (selectedFormat === 'PNG') {
      downloadPngReport(staff, selectedShift, selectedTeam);
    } else {
      triggerPdfPrint();
    }
    onShowToast(`Relatório ${selectedFormat} gerado (${selectedShift} · ${selectedTeam}).`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface pb-24">
      {/* Cabeçalho Web / Mobile */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin md:px-gutter-xl py-gutter-md print-hide">
        <div className="max-w-md md:max-w-7xl mx-auto flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar ao painel"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change shrink-0 cursor-pointer"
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
                <span className="md:hidden">Exportar Relatório</span>
                <span className="hidden md:inline">Exportação de Relatório</span>
              </h1>
              <p className="font-label text-label-md text-light-on-surface-variant truncate">
                <span className="md:hidden">Hospital de Orange</span>
                <span className="hidden md:inline">Hospital de Orange · Relatório por Turno e Equipe</span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              admin_panel_settings
            </span>
            <span className="font-label text-label-md">Admin</span>
          </span>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-md md:max-w-7xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-lg md:py-gutter-xl flex flex-col md:grid md:grid-cols-12 gap-gutter-lg md:gap-gutter-xl items-start">
        {/* Coluna Esquerda: Filtros e Formato */}
        <aside className="w-full md:col-span-4 flex flex-col gap-gutter-lg print-hide">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md md:gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                <span className="md:hidden">Filtrar escala</span>
                <span className="hidden md:inline">Configurar exportação</span>
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Filtre por turno, equipe ou gere a escala completa.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Turno</span>
              <div className="flex items-center md:flex-wrap gap-gutter-xs overflow-x-auto no-scrollbar pb-gutter-xs md:pb-0">
                {SHIFT_FILTERS.map((s) => {
                  const active = selectedShift === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedShift(s)}
                      className={
                        active
                          ? 'px-gutter-md py-gutter-sm md:py-gutter-xs rounded-full bg-light-primary text-light-on-primary shrink-0 whitespace-nowrap transition-colors duration-state-change cursor-pointer'
                          : 'px-gutter-md py-gutter-sm md:py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low shrink-0 whitespace-nowrap transition-colors duration-state-change cursor-pointer'
                      }
                    >
                      <span className="font-label text-label-md">{s}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Equipe</span>
              <div className="flex items-center md:flex-wrap gap-gutter-xs overflow-x-auto no-scrollbar pb-gutter-xs md:pb-0">
                {TEAM_FILTERS.map((t) => {
                  const active = selectedTeam === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTeam(t)}
                      className={
                        active
                          ? 'px-gutter-md py-gutter-sm md:py-gutter-xs rounded-full bg-light-primary text-light-on-primary shrink-0 whitespace-nowrap transition-colors duration-state-change cursor-pointer'
                          : 'px-gutter-md py-gutter-sm md:py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low shrink-0 whitespace-nowrap transition-colors duration-state-change cursor-pointer'
                      }
                    >
                      <span className="font-label text-label-md">{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                <span className="md:hidden">Formato do arquivo</span>
                <span className="hidden md:inline">Formato</span>
              </span>
              <div className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-xs">
                {FORMAT_OPTIONS.map((f) => {
                  const active = selectedFormat === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedFormat(f.id)}
                      className={
                        active
                          ? 'p-gutter-md md:p-gutter-sm rounded-md border border-light-primary bg-light-primary text-light-on-primary flex flex-col items-center gap-gutter-xs transition-colors duration-state-change cursor-pointer'
                          : 'p-gutter-md md:p-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low flex flex-col items-center gap-gutter-xs transition-colors duration-state-change cursor-pointer'
                      }
                    >
                      <span className="material-symbols-outlined text-title-lg md:text-title-md" aria-hidden="true">
                        {f.icon}
                      </span>
                      <span className="font-label text-label-md md:hidden">{f.mobileLabel}</span>
                      <span className="hidden md:inline font-label text-label-md">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateReport}
              className="hidden md:inline-flex w-full items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span className="font-label text-label-lg">Gerar {selectedFormat}</span>
            </button>
          </article>
        </aside>

        {/* Coluna Direita: Pré-visualização Completa */}
        <section className="w-full md:col-span-8 flex flex-col gap-gutter-sm md:gap-gutter-md print-full">
          <div className="flex items-center justify-between print-hide">
            <h2 className="font-title text-title-md md:text-title-lg text-light-on-surface">
              <span className="md:hidden">Pré-visualização</span>
              <span className="hidden md:inline">Pré-visualização do relatório</span>
            </h2>
            <span className="font-mono text-mono-md tabular-nums text-light-primary">
              {filtered.length} {filtered.length === 1 ? 'pessoa' : 'pessoas'}
            </span>
          </div>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md md:gap-gutter-lg print-full">
            <div className="flex items-center justify-between gap-gutter-sm md:gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
              <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
                <CrestAvatar sizeClass="w-8 h-8 md:w-10 md:h-10" />
                <div className="flex flex-col min-w-0">
                  <span className="font-headline text-title-md md:text-title-lg text-light-on-surface leading-tight truncate">
                    <span className="md:hidden">Relatório de Escala</span>
                    <span className="hidden md:inline">Hospital de Orange — Escala Oficial</span>
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant truncate">
                    {selectedShift === 'Todos' ? 'Todos os turnos' : `Turno ${selectedShift}`} ·{' '}
                    {selectedTeam === 'Todas' ? 'Todas as equipes' : `Equipe ${selectedTeam}`}
                  </span>
                </div>
              </div>
              <span className="font-mono text-mono-md px-gutter-sm md:px-gutter-md py-gutter-xs rounded-sm bg-light-surface-container-low text-light-on-surface shrink-0">
                {selectedFormat}
              </span>
            </div>

            {blocks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {blocks.map((block) => (
                  <div
                    key={block.key}
                    className="rounded-md bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <span className="font-label text-label-md px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container text-light-on-primary-container">
                          {block.team}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface">
                          Líder: {block.leaderName}
                        </span>
                      </div>
                      <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {block.shift} · {block.members.length}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant pt-gutter-xs">
                      {block.members.map((m) => m.name).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant text-center py-gutter-lg">
                Nenhum registro encontrado para os filtros selecionados.
              </p>
            )}
          </article>
        </section>
      </main>

      {/* MOBILE: Barra Inferior Fixa */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-gutter-md print-hide">
        <div className="max-w-md mx-auto flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap cursor-pointer"
          >
            <span className="font-label text-label-lg">Voltar</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateReport}
            className="flex-[1.6] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              download
            </span>
            <span className="font-label text-label-lg">Gerar {selectedFormat}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
