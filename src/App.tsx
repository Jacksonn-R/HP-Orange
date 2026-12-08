import { useEffect, useRef, useState } from 'react';
import { BoardView } from './components/BoardView';
import { ExportView } from './components/ExportView';
import { LoginView } from './components/LoginView';
import { OverviewView } from './components/OverviewView';
import { StaffFormView } from './components/StaffFormView';
import { Toast } from './components/Toast';
import { AppScreen, INITIAL_STAFF, ShiftName, StaffMember } from './types/roster';

const STORAGE_STAFF_KEY = 'hospital_orange_staff_v1';
const STORAGE_AUTH_KEY = 'hospital_orange_auth_v1';

function loadStoredStaff(): StaffMember[] {
  try {
    const raw = localStorage.getItem(STORAGE_STAFF_KEY);
    if (!raw) return INITIAL_STAFF;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to initial data
  }
  return INITIAL_STAFF;
}

function loadStoredAuth(): boolean {
  try {
    return localStorage.getItem(STORAGE_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [staff, setStaff] = useState<StaffMember[]>(loadStoredStaff);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(loadStoredAuth);
  const [screen, setScreen] = useState<AppScreen>(() => (loadStoredAuth() ? 'board' : 'login'));
  const [isAdmin, setIsAdmin] = useState<boolean>(true);
  const [activeShift, setActiveShift] = useState<ShiftName>('Manhã');
  const [formConfig, setFormConfig] = useState<{ mode: 'new' | 'edit'; personId?: number }>({
    mode: 'new',
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STAFF_KEY, JSON.stringify(staff));
    } catch {
      // Ignore storage quota errors
    }
  }, [staff]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AUTH_KEY, isAuthenticated ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
  }, [isAuthenticated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleLoginSuccess = (username: string) => {
    setIsAuthenticated(true);
    setIsAdmin(true);
    showToast(`Acesso confirmado para ${username}.`);
    setScreen('board');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setScreen('login');
  };

  const handleSaveStaff = (entry: Omit<StaffMember, 'id'> & { id?: number }): number => {
    const id = entry.id ?? Date.now();
    const nextMember: StaffMember = {
      id,
      name: entry.name,
      shift: entry.shift,
      team: entry.team,
      isLeader: entry.isLeader,
    };

    setStaff((prev) => {
      let updated = prev;
      if (nextMember.isLeader) {
        updated = updated.map((p) =>
          p.shift === nextMember.shift && p.team === nextMember.team
            ? { ...p, isLeader: false }
            : p,
        );
      }
      if (entry.id !== undefined) {
        return updated.map((p) => (p.id === id ? nextMember : p));
      }
      return [nextMember, ...updated];
    });

    setActiveShift(nextMember.shift);
    showToast(
      entry.id !== undefined
        ? `Escala atualizada em ${nextMember.team} (${nextMember.shift}).`
        : `${nextMember.name} cadastrado em ${nextMember.team} (${nextMember.shift}).`,
    );
    return id;
  };

  const handleDeleteStaff = (id: number) => {
    setStaff((prev) => prev.filter((p) => p.id !== id));
    showToast('Profissional removido da escala.');
  };

  return (
    <>
      {screen === 'login' && (
        <LoginView
          onLoginSuccess={handleLoginSuccess}
          onViewPublicOverview={() => setScreen('overview')}
        />
      )}

      {screen === 'overview' && (
        <OverviewView
          staff={staff}
          activeShift={activeShift}
          onSelectShift={setActiveShift}
          isAuthenticated={isAuthenticated}
          onGoToBoard={() => setScreen('board')}
          onGoToLogin={() => setScreen('login')}
        />
      )}

      {screen === 'board' && (
        <BoardView
          staff={staff}
          activeShift={activeShift}
          isAdmin={isAdmin}
          onToggleRole={() => setIsAdmin((prev) => !prev)}
          onSelectShift={setActiveShift}
          onSaveStaff={handleSaveStaff}
          onDeleteStaff={handleDeleteStaff}
          onOpenFullStaffForm={(mode, personId) => {
            setFormConfig({ mode, personId });
            setScreen('staff-form');
          }}
          onOpenFullExport={() => setScreen('export')}
          onOpenOverview={() => setScreen('overview')}
          onLogout={handleLogout}
          onShowToast={showToast}
        />
      )}

      {screen === 'staff-form' && (
        <StaffFormView
          staff={staff}
          initialMode={formConfig.mode}
          initialPersonId={formConfig.personId}
          defaultShift={activeShift}
          onSaveStaff={handleSaveStaff}
          onDeleteStaff={handleDeleteStaff}
          onBack={() => setScreen('board')}
        />
      )}

      {screen === 'export' && (
        <ExportView
          staff={staff}
          initialShift={activeShift}
          onBack={() => setScreen('board')}
          onShowToast={showToast}
        />
      )}

      <Toast message={toastMessage} />
    </>
  );
}
