import type { PersistedState, WaterContainer } from '../types';

const STORAGE_KEY = 'hydration-demo-v1';
const LEGACY_STORAGE_KEY = 'hydratation-demo-v1';

export const defaultContainers: WaterContainer[] = [
  { id: 'glass-200', name: 'Copo', amountMl: 200, kind: 'glass' },
  { id: 'bottle-500', name: 'Garrafa', amountMl: 500, kind: 'bottle' },
  { id: 'bottle-750', name: 'Squeeze', amountMl: 750, kind: 'bottle' },
];

export function createInitialState(): PersistedState {
  return {
    user: null,
    goalMl: 2450,
    containers: defaultContainers.map((container) => ({ ...container })),
    logs: [],
  };
}

export function loadState(): PersistedState {
  try {
    const currentRaw = localStorage.getItem(STORAGE_KEY);
    const legacyRaw = currentRaw ? null : localStorage.getItem(LEGACY_STORAGE_KEY);
    const raw = currentRaw ?? legacyRaw;
    if (!raw) return createInitialState();

    const saved = JSON.parse(raw) as Partial<PersistedState>;

    // Only demo data is restored locally. Previous simulated accounts are not real sessions.
    if (saved.user?.id !== 'demo-user') {
      clearDemoState();
      return createInitialState();
    }

    const restored: PersistedState = {
      user: saved.user ?? null,
      goalMl: Number(saved.goalMl) > 0 ? Number(saved.goalMl) : 2450,
      containers: Array.isArray(saved.containers) ? saved.containers : defaultContainers,
      logs: Array.isArray(saved.logs) ? saved.logs : [],
    };

    if (!currentRaw && legacyRaw) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Keep the restored demo usable when localStorage cannot be migrated.
      }
    }

    return restored;
  } catch {
    return createInitialState();
  }
}

export function saveState(state: PersistedState): void {
  if (state.user?.id !== 'demo-user') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A demonstração continua utilizável mesmo quando o navegador bloqueia o armazenamento.
  }
}

export function clearDemoState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // A limpeza local não deve impedir o encerramento da sessão.
  }
}
