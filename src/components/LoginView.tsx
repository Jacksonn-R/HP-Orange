import React, { useState } from 'react';
import { CrestAvatar } from './CrestAvatar';

interface LoginViewProps {
  onLoginSuccess: (username: string) => void;
  onViewPublicOverview: () => void;
}

export function LoginView({ onLoginSuccess, onViewPublicOverview }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim() || 'luke.kiss';
    onLoginSuccess(cleanUser);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-light-surface px-page-margin md:px-gutter-xl py-gutter-xl">
      <div className="w-full max-w-md md:max-w-4xl flex flex-col md:grid md:grid-cols-12 gap-gutter-xl items-center">
        {/* Coluna Esquerda (Desktop) / Cabeçalho (Mobile) */}
        <section className="w-full md:col-span-6 flex flex-col items-center text-center md:items-start md:text-left gap-gutter-md md:gap-gutter-lg">
          <CrestAvatar sizeClass="w-20 h-20 md:w-24 md:h-24" />

          <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <h1 className="font-headline text-headline-lg md:text-display-lg text-light-on-surface">
              Hospital de Orange
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant md:hidden">
              Escala e Separação de Efetivo
            </p>
            <p className="hidden md:block font-body text-body-lg text-light-on-surface-variant">
              Organização de efetivo em 4 turnos e 5 equipes operacionais.
            </p>
          </div>

          <div className="hidden md:flex pt-gutter-md border-t border-light-outline-variant flex-col gap-gutter-sm w-full">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Precisa apenas consultar a escala do plantão?
            </p>
            <button
              type="button"
              onClick={onViewPublicOverview}
              className="self-start inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                visibility
              </span>
              <span className="font-label text-label-lg">Visualizar escala sem login</span>
            </button>
          </div>
        </section>

        {/* Coluna Direita: Cartão de Login do Responsável */}
        <section className="w-full md:col-span-6 flex flex-col gap-gutter-lg">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-lg text-light-on-surface">Acesso do Responsável</h2>
                <p className="font-body text-body-md text-light-on-surface-variant md:hidden">
                  Entre para cadastrar, mover equipes ou exportar relatórios.
                </p>
              </div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span className="font-label text-label-md">Admin</span>
              </span>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="login-user" className="font-label text-label-md text-light-on-surface">
                  Usuário
                </label>
                <input
                  id="login-user"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="luke.kiss"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface">
                  Senha
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-md pr-12 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Mostrar ou ocultar senha"
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-gutter-xs w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap cursor-pointer"
              >
                <span className="font-label text-label-lg">Entrar como Responsável</span>
              </button>
            </form>
          </article>

          {/* Acesso Direto em Modo Leitura (Mobile) */}
          <div className="flex md:hidden flex-col items-center gap-gutter-sm text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Quer apenas consultar a escala atual?
            </p>
            <button
              type="button"
              onClick={onViewPublicOverview}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                visibility
              </span>
              <span className="font-label text-label-lg">Visualizar escala sem login</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
