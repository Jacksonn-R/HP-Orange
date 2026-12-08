import { SHIFTS, ShiftName, StaffMember, TEAMS, resolveTeamLeader } from '../types/roster';
import { CrestAvatar } from './CrestAvatar';

interface OverviewViewProps {
  staff: StaffMember[];
  activeShift: ShiftName;
  onSelectShift: (shift: ShiftName) => void;
  isAuthenticated: boolean;
  onGoToBoard: () => void;
  onGoToLogin: () => void;
}

export function OverviewView({
  staff,
  activeShift,
  onSelectShift,
  isAuthenticated,
  onGoToBoard,
  onGoToLogin,
}: OverviewViewProps) {
  const shiftObj = SHIFTS.find((s) => s.name === activeShift);
  const shiftMembers = staff.filter((p) => p.shift === activeShift);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface pb-16">
      {/* Cabeçalho Público (Modo Leitura sem Login) */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin md:px-gutter-xl py-gutter-md">
        <div className="max-w-md md:max-w-7xl mx-auto flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
          <div className="flex items-center gap-gutter-md min-w-0">
            <CrestAvatar sizeClass="w-10 h-10 md:w-11 md:h-11" />
            <div className="flex flex-col min-w-0">
              <h1 className="font-headline text-title-md md:text-headline-md text-light-on-surface leading-tight truncate">
                Visão Geral do Turno
              </h1>
              <p className="font-label text-label-md text-light-on-surface-variant md:hidden truncate">
                Hospital de Orange
              </p>
              <p className="hidden md:block font-label text-label-md text-light-on-surface-variant truncate">
                Hospital de Orange · Consulta Pública da Escala
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-surface-container-high text-light-on-surface shrink-0">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                visibility
              </span>
              <span className="font-label text-label-md md:hidden">Leitura</span>
              <span className="hidden md:inline font-label text-label-md">Modo Leitura</span>
            </span>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={onGoToBoard}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  grid_view
                </span>
                <span className="font-label text-label-md">Painel</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToLogin}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs md:py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  login
                </span>
                <span className="font-label text-label-md">Entrar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-md md:max-w-7xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
        {/* Grade dos 4 Turnos */}
        <section aria-label="Resumo dos 4 turnos" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between md:hidden">
            <h2 className="font-title text-title-md text-light-on-surface">Turnos do plantão</h2>
            <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
              {staff.length} total
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 items-stretch gap-gutter-sm md:gap-gutter-md">
            {SHIFTS.map((s) => {
              const count = staff.filter((p) => p.shift === s.name).length;
              const active = activeShift === s.name;
              return (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => onSelectShift(s.name)}
                  aria-pressed={active}
                  className={
                    active
                      ? 'h-full bg-light-primary text-light-on-primary border border-light-primary rounded-lg p-gutter-md md:p-gutter-lg text-left flex flex-col gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer'
                      : 'h-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low rounded-lg p-gutter-md md:p-gutter-lg text-left flex flex-col gap-gutter-xs transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer'
                  }
                >
                  <div className="w-full flex items-center justify-between gap-gutter-xs">
                    <span className="font-title text-title-md md:text-title-lg">{s.name}</span>
                    <span className="font-mono text-mono-md tabular-nums md:hidden">{count}</span>
                    <span className="hidden md:inline font-mono text-mono-md tabular-nums">
                      {count} ativos
                    </span>
                  </div>
                  <span
                    className={`font-label text-label-md ${
                      active ? 'text-light-on-primary-container' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {s.hours}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Quadro das 5 Equipes no Turno Selecionado */}
        <section aria-label="Equipes no turno" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Equipes — {activeShift}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {shiftObj ? shiftObj.hours : ''}
              </p>
            </div>
            <span className="font-mono text-mono-md tabular-nums px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary shrink-0">
              {shiftMembers.length} ativos
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 items-stretch gap-gutter-md">
            {TEAMS.map((team) => {
              const members = shiftMembers.filter((p) => p.team === team);
              const leader = resolveTeamLeader(members);

              return (
                <article
                  key={team}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg md:p-gutter-md flex flex-col gap-gutter-md"
                >
                  <header className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-label text-label-lg px-gutter-sm md:px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container text-light-on-primary-container shrink-0">
                        {team}
                      </span>
                      <span className="font-mono text-mono-md tabular-nums text-light-on-surface-variant">
                        {members.length}
                      </span>
                    </div>
                    <span className="font-label text-label-md text-light-on-surface">
                      Líder: {leader ? leader.name : 'Sem líder'}
                    </span>
                  </header>

                  <ul className="flex flex-col gap-gutter-xs">
                    {members.length > 0 ? (
                      members.map((m) => {
                        const isThisLeader = leader && leader.id === m.id;
                        return (
                          <li
                            key={m.id}
                            className="py-gutter-sm px-gutter-md rounded-sm bg-light-surface-container-low flex md:flex-col items-center md:items-start justify-between gap-gutter-sm md:gap-gutter-xs"
                          >
                            {isThisLeader && (
                              <span className="hidden md:inline-block self-start font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
                                Líder
                              </span>
                            )}
                            <span className="font-body text-body-md text-light-on-surface">
                              {m.name}
                            </span>
                            {isThisLeader && (
                              <span className="md:hidden font-label text-label-md px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
                                Líder
                              </span>
                            )}
                          </li>
                        );
                      })
                    ) : (
                      <li className="py-gutter-sm px-gutter-md rounded-sm bg-light-surface-container-low">
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          Sem registros
                        </span>
                      </li>
                    )}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
