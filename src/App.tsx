import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  LogOut,
  Pencil,
  Palette,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import WaterGlass from './components/WaterGlass';
import HourlyWaterChart from './components/HourlyWaterChart';
import DailyWaterChart from './components/DailyWaterChart';
import { clearDemoState, createInitialState, loadState, saveState } from './lib/storage';
import { clearSessionToken, login, logout as apiLogout, registerAccount, restoreSession, loadAccountData, createContainer as apiCreateContainer, updateContainer as apiUpdateContainer, deleteContainer as apiDeleteContainer, createWaterLog, updateWaterLog, deleteWaterLog, updateProfile, getRanking, getWaterHistory } from './lib/api';
import type { RankingEntry, RankingPeriod, WaterHistoryResponse } from './lib/api';
import type { ContainerKind, PersistedState, User, WaterContainer, WaterLog } from './types';
import { useTheme, type ThemeName } from './theme/ThemeProvider';
import { THEME_CONFIG, THEME_NAMES } from './theme/themeConfig';

type MainScreen = 'home' | 'ranking' | 'history' | 'profile';
type ModalType = 'container' | 'goal' | 'log' | null;

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
});

const numberFormatter = new Intl.NumberFormat('pt-BR');
const HISTORY_TIME_ZONE = 'America/Sao_Paulo';

function getDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: HISTORY_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return values.year + '-' + values.month + '-' + values.day;
}

function shiftDateKey(dateKey: string, offset: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offset, 12));
  return [
    String(date.getUTCFullYear()).padStart(4, '0'),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('-');
}

function buildLocalHistory(logs: WaterLog[], goalMl: number, dayCount: number): WaterHistoryResponse {
  const to = getDateKey(new Date());
  const from = shiftDateKey(to, -(dayCount - 1));
  const totals = new Map<string, { totalMl: number; logsCount: number }>();

  for (let index = 0; index < dayCount; index += 1) {
    totals.set(shiftDateKey(from, index), { totalMl: 0, logsCount: 0 });
  }

  const filteredLogs = logs.filter((log) => {
    const key = getDateKey(new Date(log.consumedAt));
    const day = totals.get(key);
    if (!day) return false;
    day.totalMl += log.amountMl;
    day.logsCount += 1;
    return true;
  });

  const days = Array.from(totals, ([date, values]) => ({
    date,
    totalMl: values.totalMl,
    goalMl,
    progressPercent: goalMl > 0 ? Math.round((values.totalMl / goalMl) * 100) : 0,
    logsCount: values.logsCount,
  }));
  const totalMl = days.reduce((sum, day) => sum + day.totalMl, 0);
  const bestDay = days.reduce<(typeof days)[number] | null>(
    (best, day) => !best || day.totalMl > best.totalMl ? day : best,
    null,
  );

  return {
    from,
    to,
    goalMl,
    totalMl,
    averageDailyMl: Math.round(totalMl / dayCount),
    goalReachedDays: days.filter((day) => day.totalMl >= goalMl).length,
    bestDay: bestDay && bestDay.totalMl > 0
      ? { date: bestDay.date, totalMl: bestDay.totalMl }
      : null,
    days,
    logs: filteredLogs,
  };
}

function formatHistoryDate(dateKey: string, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }): string {
  return new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: HISTORY_TIME_ZONE })
    .format(new Date(dateKey + 'T12:00:00Z'));
}

function isSameDay(left: string | Date, right: Date): boolean {
  return new Date(left).toDateString() === right.toDateString();
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getInitials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
}

function formatTime(date: Date): string {
  return String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
}

function formatMl(amount: number): string {
  return numberFormatter.format(Math.round(amount)) + ' ml';
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocorreu um erro inesperado. Tente novamente.';
}

function ContainerIcon({ kind }: { kind: ContainerKind }) {
  const { config } = useTheme();
  const Icon = kind === 'bottle'
    ? config.icons.containerBottle
    : kind === 'cup'
      ? config.icons.containerCup
      : config.icons.containerGlass;

  return <Icon size={21} strokeWidth={config.iconStrokeWidth} />;
}

function BrandMark() {
  const { config } = useTheme();
  const BrandIcon = config.icons.brand;

  return (
    <div className="brand-lockup">
      <div className="brand-mark">
        <BrandIcon size={22} fill={config.fillBrandIcon ? 'currentColor' : 'none'} strokeWidth={config.iconStrokeWidth} />
      </div>
      <div><strong>hydration</strong><span>um gole de cada vez</span></div>
    </div>
  );
}

interface DemoRankingEntry {
  id: string;
  name: string;
  day: number;
  week: number;
  month: number;
  isYou?: boolean;
}

function App() {
  const { theme, setTheme, config: themeConfig } = useTheme();
  const HomeIcon = themeConfig.icons.home;
  const RankingIcon = themeConfig.icons.ranking;
  const ActivityIcon = themeConfig.icons.activity;
  const GoalIcon = themeConfig.icons.goal;
  const GlassIcon = themeConfig.icons.containerGlass;
  const BottleIcon = themeConfig.icons.containerBottle;
  const CupIcon = themeConfig.icons.containerCup;
  const [state, setState] = useState<PersistedState>(loadState);
  const isDemoMode = state.user?.id === 'demo-user';
  const [isInitializing, setIsInitializing] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [appError, setAppError] = useState('');
  const [screen, setScreen] = useState<MainScreen>('home');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authWeight, setAuthWeight] = useState('70');
  const [authError, setAuthError] = useState('');
  const [modal, setModal] = useState<ModalType>(null);
  const [editingContainer, setEditingContainer] = useState<WaterContainer | null>(null);
  const [editingLog, setEditingLog] = useState<WaterLog | null>(null);
  const [logTimeInput, setLogTimeInput] = useState('');
  const [containerName, setContainerName] = useState('');
  const [containerAmount, setContainerAmount] = useState('350');
  const [containerKind, setContainerKind] = useState<ContainerKind>('glass');
  const [goalInput, setGoalInput] = useState('2450');
  const [rankingPeriod, setRankingPeriod] = useState<RankingPeriod>('day');
  const [rankingEntries, setRankingEntries] = useState<RankingEntry[]>([]);
  const [currentUserRanking, setCurrentUserRanking] = useState<RankingEntry | null>(null);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [rankingError, setRankingError] = useState('');
  const [rankingRefreshVersion, setRankingRefreshVersion] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [historyDayCount, setHistoryDayCount] = useState<7 | 30 | 90>(30);
  const [historyData, setHistoryData] = useState<WaterHistoryResponse | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [historyRefreshVersion, setHistoryRefreshVersion] = useState(0);
  const [historyLastRefresh, setHistoryLastRefresh] = useState<Date | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileWeight, setProfileWeight] = useState('70');
  const [profileHeight, setProfileHeight] = useState('170');
  const [profileGoal, setProfileGoal] = useState('2450');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    const handleSessionExpired = () => {
      clearDemoState();
      setState(createInitialState());
      setScreen('home');
      setAuthError('Sua sessão expirou. Entre novamente.');
      setIsInitializing(false);
    };

    window.addEventListener('hydration:session-expired', handleSessionExpired);
    return () => window.removeEventListener('hydration:session-expired', handleSessionExpired);
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreAccount() {
      if (state.user?.id === 'demo-user') {
        clearSessionToken();
        setIsInitializing(false);
        return;
      }

      try {
        const user = await restoreSession();
        if (!active || !user) return;

        const account = await loadAccountData();
        if (!active) return;
        setState({
          user: account.user,
          goalMl: account.user.dailyGoalMl,
          containers: account.containers,
          logs: account.today.logs,
        });
      } catch (error) {
        if (active) setAuthError(getErrorMessage(error));
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    void restoreAccount();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!state.user || isDemoMode || screen !== 'ranking') {
      setRankingEntries([]);
      setCurrentUserRanking(null);
      setRankingError('');
      setRankingLoading(false);
      return;
    }

    let active = true;
    setRankingLoading(true);
    setRankingError('');

    getRanking(rankingPeriod)
      .then((result) => {
        if (!active) return;
        setRankingEntries(result.entries);
        setCurrentUserRanking(result.currentUser);
        setLastRefresh(new Date());
      })
      .catch((error: unknown) => {
        if (!active) return;
        setRankingEntries([]);
        setCurrentUserRanking(null);
        setRankingError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setRankingLoading(false);
      });

    return () => { active = false; };
  }, [state.user?.id, isDemoMode, screen, rankingPeriod, rankingRefreshVersion]);

  useEffect(() => {
    if (!state.user || screen !== 'history') {
      setHistoryData(null);
      setHistoryError('');
      setHistoryLoading(false);
      return;
    }

    const to = getDateKey(new Date());
    const from = shiftDateKey(to, -(historyDayCount - 1));

    if (isDemoMode) {
      setHistoryData(buildLocalHistory(state.logs, state.goalMl, historyDayCount));
      setHistoryError('');
      setHistoryLastRefresh(new Date());
      setHistoryLoading(false);
      return;
    }

    let active = true;
    setHistoryLoading(true);
    setHistoryError('');

    getWaterHistory(from, to)
      .then((result) => {
        if (!active) return;
        setHistoryData(result);
        setHistoryLastRefresh(new Date());
      })
      .catch((error: unknown) => {
        if (!active) return;
        setHistoryData(null);
        setHistoryError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => { active = false; };
  }, [state.user?.id, state.logs, state.goalMl, isDemoMode, screen, historyDayCount, historyRefreshVersion]);

  const today = new Date();
  const todayLogs = useMemo(
    () => state.logs.filter((log) => isSameDay(log.consumedAt, today)).sort(
      (a, b) => new Date(b.consumedAt).getTime() - new Date(a.consumedAt).getTime(),
    ),
    [state.logs, today.toDateString()],
  );
  const totalToday = todayLogs.reduce((total, log) => total + log.amountMl, 0);
  const goal = state.goalMl;
  const progress = goal > 0 ? (totalToday / goal) * 100 : 0;
  const remaining = Math.max(goal - totalToday, 0);
  const greetingName = state.user?.name.split(' ')[0] ?? 'por aí';

  function updateState(updater: (current: PersistedState) => PersistedState) {
    setState((current) => updater(current));
  }

  function enterDemo() {
    clearSessionToken();
    setAuthError('');
    setAppError('');
    const demoUser: User = {
      id: 'demo-user',
      name: 'Você',
      email: 'demo@hydration.app',
      weightKg: 70,
      heightCm: 170,
    };
    updateState((current) => ({
      ...current,
      user: demoUser,
      goalMl: current.goalMl || 2450,
    }));
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError('');

    const email = authEmail.trim().toLowerCase();
    const password = authPassword;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
      setAuthError('Informe um e-mail válido e uma senha entre 8 e 128 caracteres.');
      return;
    }

    const name = authName.trim();
    const weight = Number(authWeight);
    if (authMode === 'register' && !name) {
      setAuthError('Como podemos chamar você?');
      return;
    }
    if (authMode === 'register' && (!Number.isInteger(weight) || weight < 30 || weight > 250)) {
      setAuthError('Informe um peso inteiro entre 30 e 250 kg.');
      return;
    }

    setIsBusy(true);
    try {
      if (authMode === 'register') {
        await registerAccount({ name, email, password, weightKg: weight });
      }
      await login(email, password);
      const account = await loadAccountData();
      clearDemoState();
      setState({
        user: account.user,
        goalMl: account.user.dailyGoalMl,
        containers: account.containers,
        logs: account.today.logs,
      });
      setScreen('home');
      setAuthPassword('');
      setAppError('');
    } catch (error) {
      clearSessionToken();
      setAuthError(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  }

  async function logout() {
    if (state.user?.id === 'demo-user') {
      clearDemoState();
      clearSessionToken();
    } else {
      try {
        await apiLogout();
      } catch (error) {
        setAppError(getErrorMessage(error));
      }
    }
    clearDemoState();
    clearSessionToken();
    setState(createInitialState());
    setScreen('home');
    setAuthError('');
    setAppError('');
  }

  async function addWater(container: WaterContainer) {
    setAppError('');
    try {
      const newLog: WaterLog = state.user?.id === 'demo-user'
        ? {
            id: 'log-' + Date.now() + '-' + Math.random().toString(16).slice(2),
            containerId: container.id,
            containerName: container.name,
            amountMl: container.amountMl,
            consumedAt: new Date().toISOString(),
          }
        : await createWaterLog(container.id);
      updateState((current) => ({ ...current, logs: [...current.logs, newLog] }));
    } catch (error) {
      setAppError(getErrorMessage(error));
    }
  }

  function openEditLog(log: WaterLog) {
    setEditingLog(log);
    setLogTimeInput(formatTime(new Date(log.consumedAt)));
    setModal('log');
  }

  async function saveLogTime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingLog || logTimeInput.length !== 5 || logTimeInput[2] !== ':') return;
    const [hours, minutes] = logTimeInput.split(':').map(Number);
    if (!Number.isInteger(hours) || hours < 0 || hours > 23 || !Number.isInteger(minutes) || minutes < 0 || minutes > 59) return;
    const consumedAt = new Date(editingLog.consumedAt);
    consumedAt.setHours(hours, minutes, 0, 0);

    setAppError('');
    try {
      const updatedLog = state.user?.id === 'demo-user'
        ? { ...editingLog, consumedAt: consumedAt.toISOString() }
        : await updateWaterLog(editingLog.id, consumedAt.toISOString());
      updateState((current) => ({
        ...current,
        logs: current.logs.map((log) => log.id === editingLog.id ? updatedLog : log),
      }));
      setEditingLog(null);
      setModal(null);
    } catch (error) {
      setAppError(getErrorMessage(error));
    }
  }

  async function deleteLog(logId: string) {
    setAppError('');
    try {
      if (state.user?.id !== 'demo-user') await deleteWaterLog(logId);
      updateState((current) => ({
        ...current,
        logs: current.logs.filter((log) => log.id !== logId),
      }));
    } catch (error) {
      setAppError(getErrorMessage(error));
    }
  }

  function openNewContainer() {
    setEditingContainer(null);
    setContainerName('');
    setContainerAmount('350');
    setContainerKind('glass');
    setModal('container');
  }

  function openEditContainer(container: WaterContainer) {
    setEditingContainer(container);
    setContainerName(container.name);
    setContainerAmount(String(container.amountMl));
    setContainerKind(container.kind);
    setModal('container');
  }

  async function saveContainer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = containerName.trim();
    const amount = Math.round(Number(containerAmount));
    if (!name || !Number.isFinite(amount) || amount < 1 || amount > 5000) return;

    setAppError('');
    try {
      if (editingContainer) {
        const savedContainer = state.user?.id === 'demo-user'
          ? { ...editingContainer, name, amountMl: amount, kind: containerKind }
          : await apiUpdateContainer(editingContainer.id, { name, amountMl: amount, kind: containerKind });
        updateState((current) => ({
          ...current,
          containers: current.containers.map((container) => (
            container.id === editingContainer.id ? savedContainer : container
          )),
        }));
      } else {
        const newContainer: WaterContainer = state.user?.id === 'demo-user'
          ? { id: 'container-' + Date.now(), name, amountMl: amount, kind: containerKind }
          : await apiCreateContainer({ name, amountMl: amount, kind: containerKind });
        updateState((current) => ({ ...current, containers: [...current.containers, newContainer] }));
      }
      setModal(null);
    } catch (error) {
      setAppError(getErrorMessage(error));
    }
  }

  async function removeContainer(containerId: string) {
    setAppError('');
    try {
      if (state.user?.id !== 'demo-user') await apiDeleteContainer(containerId);
      updateState((current) => ({
        ...current,
        containers: current.containers.filter((container) => container.id !== containerId),
      }));
    } catch (error) {
      setAppError(getErrorMessage(error));
    }
  }

  function openGoalModal() {
    setGoalInput(String(state.goalMl));
    setModal('goal');
  }

  async function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Math.round(Number(goalInput));
    if (!Number.isFinite(amount) || amount < 300 || amount > 6000) return;

    setAppError('');
    try {
      if (state.user?.id !== 'demo-user') await updateProfile({ dailyGoalMl: amount });
      updateState((current) => ({ ...current, goalMl: amount }));
      setModal(null);
    } catch (error) {
      setAppError(getErrorMessage(error));
    }
  }

  function openProfile() {
    if (!state.user) return;
    setProfileName(state.user.name);
    setProfileWeight(String(state.user.weightKg));
    setProfileHeight(String(state.user.heightCm));
    setProfileGoal(String(state.goalMl));
    setProfileSaved(false);
    setAppError('');
    setScreen('profile');
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = profileName.trim();
    const weightKg = Number(profileWeight);
    const heightCm = Number(profileHeight);
    const dailyGoalMl = Number(profileGoal);

    if (!name || name.length > 60) {
      setAppError('Informe um nome entre 1 e 60 caracteres.');
      return;
    }
    if (!Number.isInteger(weightKg) || weightKg < 30 || weightKg > 250) {
      setAppError('Informe um peso inteiro entre 30 e 250 kg.');
      return;
    }
    if (!Number.isInteger(heightCm) || heightCm < 100 || heightCm > 250) {
      setAppError('Informe uma altura inteira entre 100 e 250 cm.');
      return;
    }
    if (!Number.isInteger(dailyGoalMl) || dailyGoalMl < 300 || dailyGoalMl > 6000) {
      setAppError('Informe uma meta entre 300 e 6000 ml.');
      return;
    }

    setProfileSaving(true);
    setProfileSaved(false);
    setAppError('');
    try {
      const updatedUser = state.user?.id === 'demo-user'
        ? { ...state.user, name, weightKg, heightCm }
        : await updateProfile({ name, weightKg, heightCm, dailyGoalMl });
      updateState((current) => ({
        ...current,
        user: updatedUser,
        goalMl: dailyGoalMl,
      }));
      setProfileSaved(true);
    } catch (error) {
      setAppError(getErrorMessage(error));
    } finally {
      setProfileSaving(false);
    }
  }

  function refreshRanking() {
    if (isDemoMode) {
      setRefreshing(true);
      window.setTimeout(() => setRefreshing(false), 650);
      return;
    }
    setRankingRefreshVersion((current) => current + 1);
  }

  // Os participantes fictícios existem somente para ilustrar o ranking na demonstração.
  const demoRankingRows: DemoRankingEntry[] = isDemoMode ? [
    { id: 'ana', name: 'Ana Clara', day: 2150, week: 12800, month: 48500 },
    { id: 'lucas', name: 'Lucas Martins', day: 1900, week: 11600, month: 43800 },
    { id: 'marina', name: 'Marina Costa', day: 1650, week: 10900, month: 41200 },
    { id: 'pedro', name: 'Pedro Henrique', day: 950, week: 8200, month: 36800 },
    { id: 'bia', name: 'Beatriz Lima', day: 800, week: 7600, month: 33100 },
  ] : [];
  // Os totais fictícios continuam restritos à demonstração.
  const demoRanking: DemoRankingEntry[] = isDemoMode ? [
    ...demoRankingRows,
    {
      id: 'demo-user',
      name: state.user?.name ?? 'Você',
      day: totalToday,
      week: totalToday * 4.2,
      month: totalToday * 17,
      isYou: true,
    },
  ] : [];
  const sortedDemoRanking = [...demoRanking].sort(
    (a, b) => b[rankingPeriod] - a[rankingPeriod],
  );
  const sortedRanking: RankingEntry[] = isDemoMode
    ? sortedDemoRanking.map((entry, index) => ({
        id: entry.id,
        name: entry.name,
        position: index + 1,
        totalMl: entry[rankingPeriod],
        isYou: entry.isYou,
      }))
    : rankingEntries.map((entry) => ({
        ...entry,
        isYou: entry.id === state.user?.id,
      }));
  const currentUserOutsideTop100 = !isDemoMode &&
    currentUserRanking !== null &&
    !rankingEntries.some((entry) => entry.id === currentUserRanking.id)
    ? { ...currentUserRanking, isYou: true }
    : null;
  const displayedRanking = currentUserOutsideTop100
    ? [...sortedRanking, currentUserOutsideTop100]
    : sortedRanking;

  if (isInitializing) {
    return (
      <div className="auth-page">
        <div className="auth-panel"><p>Carregando sua sessão...</p></div>
      </div>
    );
  }

  if (!state.user) {
    return (
      <div className="auth-page">
        <div className="auth-decoration decoration-one" />
        <div className="auth-decoration decoration-two" />
        <div className="auth-panel">
          <div className="auth-brand"><BrandMark /></div>
          <div className="auth-illustration">
            <div className="auth-sun" />
            <div className="auth-glass">
              <div className="auth-glass-water" />
              <span className="auth-glass-shine" />
            </div>
            <div className="auth-drop drop-a">✦</div>
            <div className="auth-drop drop-b">·</div>
          </div>
          <div className="auth-copy">
            <span className="eyebrow">SEU MOMENTO DE PAUSA</span>
            <h1>Pequenos goles.<br /><span>Grandes cuidados.</span></h1>
            <p>Uma ajudinha leve para lembrar de cuidar de você ao longo do dia.</p>
          </div>
          <form className="auth-form" onSubmit={handleAuth}>
            {authMode === 'register' && (
              <label className="field-label">
                Seu nome
                <input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Como podemos chamar você?" autoComplete="name" />
              </label>
            )}
            <label className="field-label">
              E-mail
              <input type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="voce@email.com" autoComplete="email" />
            </label>
            <label className="field-label">
              Senha
              <input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="Sua senha" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} />
            </label>
            {authMode === 'register' && (
              <label className="field-label">
                Peso aproximado (kg)
                <input type="number" min="30" max="250" value={authWeight} onChange={(event) => setAuthWeight(event.target.value)} />
                <span className="field-hint">Usaremos apenas para sugerir uma meta inicial.</span>
              </label>
            )}
            {authError && <p className="form-error">{authError}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={isBusy}>
              {isBusy ? 'Conectando...' : authMode === 'register' ? 'Criar minha conta' : 'Entrar'} <ChevronRight size={18} />
            </button>
          </form>
          <div className="auth-switch">
            {authMode === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'}
            <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}>
              {authMode === 'login' ? 'Criar conta' : 'Fazer login'}
            </button>
          </div>
          <button type="button" className="demo-link" onClick={enterDemo}>Entrar na demonstração <ArrowUpRight size={15} /></button>
          <p className="prototype-note">Contas oficiais sincronizam com o servidor. A demonstração usa dados locais.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell" data-icon-treatment={themeConfig.visual.iconTreatment} data-surface-treatment={themeConfig.visual.surfaceTreatment}>
      <aside className="sidebar">
        <BrandMark />
        <div className="sidebar-label">MENU</div>
        <nav className="side-nav" aria-label="Navegação principal">
          <button type="button" className={screen === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => setScreen('home')}>
            <HomeIcon size={19} strokeWidth={themeConfig.iconStrokeWidth} /> <span>Minha hidratação</span>
          </button>
          <button type="button" className={screen === 'ranking' ? 'nav-item active' : 'nav-item'} onClick={() => setScreen('ranking')}>
            <RankingIcon size={19} strokeWidth={themeConfig.iconStrokeWidth} /> <span>Ranking</span><span className="nav-pill">Ao vivo</span>
          </button>
          <button type="button" className={screen === 'history' ? 'nav-item active' : 'nav-item'} onClick={() => setScreen('history')}>
            <CalendarDays size={19} strokeWidth={themeConfig.iconStrokeWidth} /> <span>Histórico</span>
          </button>
          <button type="button" className={screen === 'profile' ? 'nav-item active' : 'nav-item'} onClick={openProfile}>
            <UserRound size={19} strokeWidth={themeConfig.iconStrokeWidth} /> <span>Perfil</span>
          </button>
        </nav>

      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-date"><CalendarDays size={17} /><span>{dateFormatter.format(today)}</span></div>
          <div className="topbar-user">
            <div className="avatar">{getInitials(state.user.name)}</div>
            <div className="topbar-user-copy"><strong>{state.user.name}</strong></div>
            <label className="theme-control">
              <Palette size={15} aria-hidden="true" />
              <select aria-label="Tema visual" value={theme} onChange={(event) => setTheme(event.target.value as ThemeName)}>
                {THEME_NAMES.map((themeName) => (
                  <option key={themeName} value={themeName}>{THEME_CONFIG[themeName].selectorLabel}</option>
                ))}
              </select>
            </label>
            <button type="button" className="icon-button topbar-logout" aria-label="Sair" onClick={logout}><LogOut size={17} /></button>
          </div>
        </header>

        <main className="main-content">
          {appError && <p className="form-error" role="alert">{appError}</p>}
          {screen === 'home' ? (
            <>
              <div className="page-heading">
                <div>
                  <h1>{getGreeting()}, {greetingName}</h1>
                </div>
                <button type="button" className="button button-soft" onClick={openGoalModal}><Settings2 size={17} /> Meta diária</button>
              </div>

              <section className="hero-grid">
                <div className="hydration-card">
                  <div className="hydration-card-copy">
                    <span className="card-kicker"><span className="kicker-dot" /> HOJE</span>
                    <div className="consumed-amount">{formatMl(totalToday)}</div>
                    <div className="goal-caption">de {formatMl(goal)} da sua meta diária</div>
                    <div className="progress-track"><div className="progress-fill" style={{ width: Math.min(progress, 100) + '%' }} /></div>
                    <div className="progress-foot"><strong>{Math.round(progress)}% concluído</strong><span>{remaining > 0 ? formatMl(remaining) + ' restantes' : 'Meta alcançada!'}</span></div>
                    {totalToday >= goal && <div className="goal-reached"><Check size={15} /> Você chegou à sua meta de hoje!</div>}
                  </div>
                  <div className="hydration-visual">
                    <div className="visual-orbit orbit-one" />
                    <div className="visual-orbit orbit-two" />
                    <div className="visual-sparkle sparkle-a">✦</div>
                    <div className="visual-sparkle sparkle-b">✧</div>
                    <WaterGlass progress={progress} consumedMl={totalToday} goalMl={goal} />
                    <div className="glass-label"><ActivityIcon size={14} strokeWidth={themeConfig.iconStrokeWidth} /> cada gole conta</div>
                  </div>
                </div>


              </section>

              <section className="content-section hourly-chart-section">
                <div className="section-heading"><h2>Consumo por hora</h2><span className="section-side-note">ml registrados hoje</span></div>
                <HourlyWaterChart logs={todayLogs} />
              </section>

              <section className="content-section">
                <div className="section-heading">
                  <h2>Registrar água</h2>
                </div>
                <div className="container-grid">
                  {state.containers.map((container) => (
                    <div className="container-card" key={container.id}>
                      <button type="button" className="container-add" onClick={() => addWater(container)} aria-label={'Adicionar ' + formatMl(container.amountMl) + ' com ' + container.name}>
                        <div className={'container-illustration ' + container.kind}><ContainerIcon kind={container.kind} /></div>
                        <strong>{container.name}</strong>
                        <span>{formatMl(container.amountMl)}</span>
                        <span className="add-hint"><Plus size={15} /> Adicionar</span>
                      </button>
                      <div className="container-actions">
                        <button type="button" aria-label={'Editar ' + container.name} onClick={() => openEditContainer(container)}><Pencil size={13} /></button>
                        <button type="button" aria-label={'Excluir ' + container.name} onClick={() => removeContainer(container.id)}><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                  <button type="button" className="container-card add-container-card" onClick={openNewContainer}>
                    <span className="add-container-icon"><Plus size={22} /></span><strong>Novo recipiente</strong><span>Personalize do seu jeito</span>
                  </button>
                </div>
              </section>

              <section className="content-section activity-section">
                <div className="section-heading activity-heading">
                  <h2>Registros de hoje</h2>
                  <span className="activity-count">{todayLogs.length}</span>
                </div>
                {todayLogs.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon"><HomeIcon size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                    <div><strong>Seu primeiro gole está esperando!</strong><p>Quando você registrar água, ela vai aparecer aqui.</p></div>
                  </div>
                ) : (
                  <div className="activity-list">
                    {todayLogs.map((log) => (
                      <div className="activity-row" key={log.id}>
                        <div className="activity-icon"><ActivityIcon size={18} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                        <div className="activity-copy"><strong>{log.containerName}</strong><span><Clock3 size={13} /> {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(log.consumedAt))}</span></div>
                        <strong className="activity-amount">+{formatMl(log.amountMl)}</strong>
                        <button type="button" className="activity-edit" aria-label={'Editar horário de ' + log.containerName} onClick={() => openEditLog(log)}><Pencil size={15} /></button>
                        <button type="button" className="activity-delete" aria-label="Remover registro" onClick={() => deleteLog(log.id)}><Trash2 size={15} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : screen === 'ranking' ? (
            <section className="ranking-page">
              <div className="page-heading">
                <div><h1>Ranking</h1></div>
                <button type="button" className="button button-soft" onClick={refreshRanking} disabled={isDemoMode ? refreshing : rankingLoading}><RefreshCw size={16} className={(isDemoMode ? refreshing : rankingLoading) ? 'spin' : ''} /> Atualizar</button>
              </div>
              <div className="ranking-toolbar">
                <div className="period-tabs" role="tablist" aria-label="Período do ranking">
                  <button type="button" role="tab" aria-selected={rankingPeriod === 'day'} className={rankingPeriod === 'day' ? 'period-tab active' : 'period-tab'} onClick={() => setRankingPeriod('day')}>Hoje</button>
                  <button type="button" role="tab" aria-selected={rankingPeriod === 'week'} className={rankingPeriod === 'week' ? 'period-tab active' : 'period-tab'} onClick={() => setRankingPeriod('week')}>Esta semana</button>
                  <button type="button" role="tab" aria-selected={rankingPeriod === 'month'} className={rankingPeriod === 'month' ? 'period-tab active' : 'period-tab'} onClick={() => setRankingPeriod('month')}>Este mês</button>
                </div>
                <span className="ranking-period-note"><CalendarDays size={14} /> {rankingPeriod === 'day' ? shortDateFormatter.format(today) : rankingPeriod === 'week' ? 'Segunda a domingo' : 'Mês atual'}</span>
              </div>

              <div className="ranking-table-card">
                <div className="ranking-table-heading"><h2>Classificação</h2><span className="people-count"><UserRound size={15} /> {isDemoMode ? displayedRanking.length + ' pessoas' : currentUserOutsideTop100 ? 'Top 100 + você' : rankingEntries.length === 100 ? 'Top 100' : rankingEntries.length + ' pessoas'}</span></div>
                <div className="ranking-table">
                  {!isDemoMode && rankingLoading ? (
                    <div className="empty-state"><div><strong>Carregando ranking...</strong><p>Buscando os resultados mais recentes.</p></div></div>
                  ) : !isDemoMode && rankingError ? (
                    <div className="empty-state" role="alert">
                      <div className="empty-icon"><RankingIcon size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                      <div><strong>Não foi possível carregar o ranking</strong><p>{rankingError}</p></div>
                    </div>
                  ) : displayedRanking.length > 0 ? displayedRanking.map((entry) => (
                    <div className={entry.isYou ? 'ranking-row is-you' : 'ranking-row'} key={entry.id}>
                      <span className={'rank-position ' + (entry.position <= 3 ? 'top-rank' : '')}>{String(entry.position).padStart(2, '0')}</span>
                      <div className="rank-avatar">{getInitials(entry.name)}</div>
                      <div className="rank-user"><strong>{entry.name}</strong>{entry.isYou && <span>Essa é sua posição</span>}</div>
                      <strong className="rank-volume">{formatMl(entry.totalMl)}</strong>
                      {entry.isYou ? <span className="you-badge">VOCÊ</span> : <span className="rank-trend"><ArrowUpRight size={14} /></span>}
                    </div>
                  )) : (
                    <div className="empty-state">
                      <div className="empty-icon"><RankingIcon size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                      <div><strong>{isDemoMode ? 'Ranking demonstrativo vazio' : 'Ainda não há participantes no ranking'}</strong><p>{isDemoMode ? 'Os participantes de demonstração aparecerão aqui.' : 'Os resultados aparecerão conforme os usuários registrarem seus consumos.'}</p></div>
                    </div>
                  )}
                </div>
              </div>
              <p className="ranking-footnote"><Sparkles size={14} /> {isDemoMode ? 'Modo demonstração: participantes e totais ilustrativos.' : 'Ranking atualizado a partir dos consumos registrados.'}</p>
              {lastRefresh && <span className="refresh-label">Atualizado às {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(lastRefresh)}</span>}
            </section>
          ) : screen === 'history' ? (
            <section className="history-page">
              <div className="page-heading">
                <div>
                  <h1>Histórico</h1>
                  <p>Acompanhe seus registros e sua evolução ao longo dos dias.</p>
                </div>
                <button
                  type="button"
                  className="button button-soft"
                  onClick={() => setHistoryRefreshVersion((current) => current + 1)}
                  disabled={historyLoading}
                >
                  <RefreshCw size={16} className={historyLoading ? 'spin' : ''} /> Atualizar
                </button>
              </div>

              <div className="history-toolbar">
                <div className="period-tabs" role="group" aria-label="Intervalo do histórico">
                  <button type="button" className={historyDayCount === 7 ? 'period-tab active' : 'period-tab'} aria-pressed={historyDayCount === 7} onClick={() => setHistoryDayCount(7)}>7 dias</button>
                  <button type="button" className={historyDayCount === 30 ? 'period-tab active' : 'period-tab'} aria-pressed={historyDayCount === 30} onClick={() => setHistoryDayCount(30)}>30 dias</button>
                  <button type="button" className={historyDayCount === 90 ? 'period-tab active' : 'period-tab'} aria-pressed={historyDayCount === 90} onClick={() => setHistoryDayCount(90)}>90 dias</button>
                </div>
                <span className="ranking-period-note"><CalendarDays size={14} /> {historyData ? formatHistoryDate(historyData.from, { day: '2-digit', month: 'short' }) + ' — ' + formatHistoryDate(historyData.to, { day: '2-digit', month: 'short', year: 'numeric' }) : 'Últimos dias'}</span>
              </div>

              {historyLoading ? (
                <div className="empty-state"><div><strong>Carregando histórico...</strong><p>Buscando seus registros e estatísticas.</p></div></div>
              ) : historyError ? (
                <div className="empty-state" role="alert">
                  <div className="empty-icon"><CalendarDays size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                  <div><strong>Não foi possível carregar o histórico</strong><p>{historyError}</p></div>
                </div>
              ) : historyData ? (
                <>
                  <div className="history-stat-grid">
                    <article className="history-stat-card">
                      <span>Total no período</span>
                      <strong>{formatMl(historyData.totalMl)}</strong>
                      <small>{historyData.days.reduce((sum, day) => sum + day.logsCount, 0)} registros</small>
                    </article>
                    <article className="history-stat-card">
                      <span>Média diária</span>
                      <strong>{formatMl(historyData.averageDailyMl)}</strong>
                      <small>Inclui dias sem registro</small>
                    </article>
                    <article className="history-stat-card">
                      <span>Metas alcançadas</span>
                      <strong>{historyData.goalReachedDays}<small> / {historyData.days.length} dias</small></strong>
                      <small>Considerando a meta atual</small>
                    </article>
                    <article className="history-stat-card">
                      <span>Melhor dia</span>
                      <strong>{historyData.bestDay ? formatMl(historyData.bestDay.totalMl) : '—'}</strong>
                      <small>{historyData.bestDay ? formatHistoryDate(historyData.bestDay.date, { day: '2-digit', month: 'short' }) : 'Sem consumos no período'}</small>
                    </article>
                  </div>

                  <section className="content-section">
                    <div className="section-heading">
                      <h2>Consumo por dia</h2>
                      <span className="section-side-note">Cada barra representa um dia</span>
                    </div>
                    <DailyWaterChart days={historyData.days} />
                    <p className="history-disclaimer">O cálculo de metas passadas usa sua meta diária atual, pois alterações anteriores não são armazenadas por dia.</p>
                  </section>

                  <section className="content-section history-records-section">
                    <div className="section-heading">
                      <h2>Registros do período</h2>
                      <span className="section-side-note">{historyData.logs.length} registros</span>
                    </div>
                    {historyData.logs.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-icon"><CalendarDays size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                        <div><strong>Nenhum consumo nesse período</strong><p>Quando você registrar água, seus consumos aparecerão aqui.</p></div>
                      </div>
                    ) : (
                      <div className="history-day-list">
                        {[...historyData.days].reverse().filter((day) => day.logsCount > 0).map((day) => {
                          const dayLogs = historyData.logs
                            .filter((log) => getDateKey(new Date(log.consumedAt)) === day.date)
                            .sort((a, b) => new Date(b.consumedAt).getTime() - new Date(a.consumedAt).getTime());
                          return (
                            <section className="history-day-group" key={day.date}>
                              <div className="history-day-heading">
                                <strong>{formatHistoryDate(day.date)}</strong>
                                <span>{formatMl(day.totalMl)} · {day.logsCount} registros</span>
                              </div>
                              <div className="activity-list">
                                {dayLogs.map((log) => (
                                  <div className="activity-row" key={log.id}>
                                    <div className="activity-icon"><ActivityIcon size={18} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                                    <div className="activity-copy">
                                      <strong>{log.containerName}</strong>
                                      <span><Clock3 size={13} /> {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: HISTORY_TIME_ZONE }).format(new Date(log.consumedAt))}</span>
                                    </div>
                                    <strong className="activity-amount">+{formatMl(log.amountMl)}</strong>
                                  </div>
                                ))}
                              </div>
                            </section>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </>
              ) : null}
              {historyLastRefresh && <span className="refresh-label">Atualizado às {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(historyLastRefresh)}</span>}
            </section>
          ) : (
            <section className="profile-page">
              <div className="page-heading">
                <div>
                  <h1>Meu perfil</h1>
                  <p>Gerencie suas informações pessoais e sua meta de hidratação.</p>
                </div>
              </div>

              <div className="profile-summary">
                <div className="profile-avatar">{getInitials(state.user.name)}</div>
                <div className="profile-summary-copy">
                  <strong>{state.user.name}</strong>
                  <span>{state.user.email}</span>
                  <small>Conta {isDemoMode ? 'de demonstração' : 'oficial'}</small>
                </div>
              </div>

              <form className="profile-form" onSubmit={saveProfile}>
                <section className="profile-card">
                  <div className="section-heading">
                    <h2>Informações pessoais</h2>
                    <span className="section-side-note">Seus dados básicos</span>
                  </div>
                  <div className="profile-fields">
                    <label className="field-label profile-field-wide">
                      Nome de exibição
                      <input value={profileName} onChange={(event) => setProfileName(event.target.value)} maxLength={60} autoComplete="name" required />
                    </label>
                    <label className="field-label profile-field-wide">
                      E-mail
                      <input value={state.user.email} readOnly aria-readonly="true" />
                      <span className="field-hint">O e-mail da conta não pode ser alterado nesta versão.</span>
                    </label>
                    <label className="field-label">
                      Peso (kg)
                      <input type="number" min="30" max="250" step="1" value={profileWeight} onChange={(event) => setProfileWeight(event.target.value)} required />
                    </label>
                    <label className="field-label">
                      Altura (cm)
                      <input type="number" min="100" max="250" step="1" value={profileHeight} onChange={(event) => setProfileHeight(event.target.value)} required />
                    </label>
                  </div>
                </section>

                <section className="profile-card">
                  <div className="section-heading">
                    <h2>Meta de hidratação</h2>
                    <span className="section-side-note">Personalize seu objetivo diário</span>
                  </div>
                  <div className="profile-goal-field">
                    <label className="field-label">
                      Meta diária (ml)
                      <input type="number" min="300" max="6000" step="50" value={profileGoal} onChange={(event) => setProfileGoal(event.target.value)} required />
                    </label>
                    <p className="field-hint">A meta é pessoal e pode ser ajustada quando quiser. A estimativa inicial considera seu peso, mas não substitui orientação profissional.</p>
                  </div>
                </section>

                {profileSaved && <p className="profile-success" role="status"><Check size={15} /> Perfil atualizado com sucesso.</p>}
                <div className="profile-actions">
                  <button type="button" className="button button-outline" onClick={openProfile}>Descartar alterações</button>
                  <button type="submit" className="button button-primary" disabled={profileSaving}>
                    <Check size={16} /> {profileSaving ? 'Salvando...' : 'Salvar perfil'}
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
        <footer className="app-footer"><span>Feito com cuidado <span className="footer-heart">♥</span></span><span>HYDRATION · PROTÓTIPO</span></footer>
      </div>

      {modal && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div><span className="eyebrow">{modal === 'goal' ? 'SEU RITMO, SUAS REGRAS' : modal === 'log' ? 'AJUSTE SEU REGISTRO' : 'PERSONALIZE SEU DIA'}</span><h2 id="modal-title">{modal === 'goal' ? 'Ajustar meta diária' : modal === 'log' ? 'Editar horário' : editingContainer ? 'Editar recipiente' : 'Novo recipiente'}</h2></div>
              <button type="button" className="icon-button" aria-label="Fechar" onClick={() => setModal(null)}><X size={19} /></button>
            </div>
            {modal === 'goal' ? (
              <form className="modal-form" onSubmit={saveGoal}>
                <label className="field-label">Sua meta diária (ml)<input type="number" min="300" max="6000" step="50" value={goalInput} onChange={(event) => setGoalInput(event.target.value)} autoFocus /></label>
                <div className="modal-tip"><GoalIcon size={18} strokeWidth={themeConfig.iconStrokeWidth} /><p>Uma estimativa inicial simples é 35 ml por kg de peso. Você pode ajustar esse valor como preferir; ele não substitui orientação profissional.</p></div>
                <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(null)}>Cancelar</button><button type="submit" className="button button-primary"><Check size={16} /> Salvar meta</button></div>
              </form>
            ) : modal === 'log' ? (
              <form className="modal-form" onSubmit={saveLogTime}>
                <label className="field-label">Horário do consumo<input type="time" value={logTimeInput} onChange={(event) => setLogTimeInput(event.target.value)} required autoFocus /></label>
                <p className="field-hint">A quantidade e a data do registro serão mantidas; apenas o horário será alterado.</p>
                <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(null)}>Cancelar</button><button type="submit" className="button button-primary"><Check size={16} /> Salvar horário</button></div>
              </form>
            ) : (
              <form className="modal-form" onSubmit={saveContainer}>
                <label className="field-label">Nome do recipiente<input value={containerName} onChange={(event) => setContainerName(event.target.value)} placeholder="Ex.: Minha garrafa" autoFocus maxLength={32} required /></label>
                <label className="field-label">Capacidade (ml)<input type="number" min="1" max="5000" value={containerAmount} onChange={(event) => setContainerAmount(event.target.value)} required /></label>
                <div className="field-label">Tipo de recipiente
                  <div className="kind-options">
                    <button type="button" className={containerKind === 'glass' ? 'kind-option selected' : 'kind-option'} onClick={() => setContainerKind('glass')}><GlassIcon size={20} strokeWidth={themeConfig.iconStrokeWidth} /> Copo</button>
                    <button type="button" className={containerKind === 'bottle' ? 'kind-option selected' : 'kind-option'} onClick={() => setContainerKind('bottle')}><BottleIcon size={20} strokeWidth={themeConfig.iconStrokeWidth} /> Garrafa</button>
                    <button type="button" className={containerKind === 'cup' ? 'kind-option selected' : 'kind-option'} onClick={() => setContainerKind('cup')}><CupIcon size={20} strokeWidth={themeConfig.iconStrokeWidth} /> Outro</button>
                  </div>
                </div>
                <p className="field-hint">Alterar ou excluir um recipiente não modifica os registros anteriores.</p>
                <div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setModal(null)}>Cancelar</button><button type="submit" className="button button-primary"><Check size={16} /> Salvar recipiente</button></div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
