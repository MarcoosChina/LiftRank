import { AsyncStorage } from 'expo-sqlite/kv-store';

/** Chave do contador no `kv-store` (não contém senha nem e-mail). */
export const LOGIN_ATTEMPTS_STORAGE_KEY = 'liftrank.login-attempts.v1';

/** Só começa a atrasar depois de 5 falhas seguidas. */
export const FAILURES_BEFORE_DELAY = 5;

/** Atraso inicial após a 5ª falha; dobra a cada nova falha até o teto. */
export const BASE_DELAY_MS = 5_000;
export const MAX_DELAY_MS = 30_000;

export interface LoginAttemptState {
  /** Falhas seguidas desde o último login bem-sucedido. */
  failures: number;
  /** Instante (epoch ms) até o qual uma nova tentativa deve esperar. */
  blockedUntil: number;
}

export interface LoginThrottleResult extends LoginAttemptState {
  /** Atraso aplicado por esta falha (0 antes da 5ª). */
  delayMs: number;
}

const EMPTY_STATE: LoginAttemptState = { failures: 0, blockedUntil: 0 };

/** Último estado conhecido; usado só se o `kv-store` falhar. */
let memoryState: LoginAttemptState = { ...EMPTY_STATE };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Lê e valida o contador salvo; registro inválido volta ao estado zerado. */
export function parseLoginAttemptState(raw: string | null): LoginAttemptState {
  if (!raw) return { ...EMPTY_STATE };
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return { ...EMPTY_STATE };
    const failures = Number(value.failures);
    const blockedUntil = Number(value.blockedUntil);
    if (!Number.isInteger(failures) || failures < 0) return { ...EMPTY_STATE };
    if (!Number.isFinite(blockedUntil) || blockedUntil < 0) return { ...EMPTY_STATE };
    return { failures, blockedUntil };
  } catch {
    return { ...EMPTY_STATE };
  }
}

/**
 * Atraso crescente depois de 5 falhas seguidas:
 * 5ª → 5s, 6ª → 10s, 7ª → 20s, 8ª em diante → 30s (sem bloqueio permanente).
 */
export function getLoginDelayMs(failures: number): number {
  if (!Number.isFinite(failures) || failures < FAILURES_BEFORE_DELAY) return 0;
  const steps = failures - FAILURES_BEFORE_DELAY;
  return Math.min(BASE_DELAY_MS * 2 ** steps, MAX_DELAY_MS);
}

function readState(): LoginAttemptState {
  try {
    const state = parseLoginAttemptState(AsyncStorage.getItemSync(LOGIN_ATTEMPTS_STORAGE_KEY));
    memoryState = state;
    return state;
  } catch (error) {
    if (__DEV__) console.warn('[login-throttle] falha ao ler tentativas', error);
    return memoryState;
  }
}

function writeState(state: LoginAttemptState): void {
  memoryState = state;
  try {
    if (state.failures === 0 && state.blockedUntil === 0) {
      AsyncStorage.removeItemSync(LOGIN_ATTEMPTS_STORAGE_KEY);
      return;
    }
    AsyncStorage.setItemSync(LOGIN_ATTEMPTS_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    if (__DEV__) console.warn('[login-throttle] falha ao salvar tentativas', error);
  }
}

/** Estado atual do contador (lido do `kv-store`). */
export function getLoginThrottleState(): LoginAttemptState {
  return readState();
}

/** Quanto falta (ms) até a próxima tentativa ser permitida; 0 = liberado. */
export function getLoginRemainingDelayMs(now = Date.now()): number {
  const state = readState();
  if (state.failures < FAILURES_BEFORE_DELAY) return 0;
  return Math.max(0, state.blockedUntil - now);
}

/** Conta mais uma falha e devolve o atraso/instante liberado para a próxima. */
export function recordFailedLoginAttempt(now = Date.now()): LoginThrottleResult {
  const previous = readState();
  const failures = previous.failures + 1;
  const delayMs = getLoginDelayMs(failures);
  const next: LoginAttemptState = {
    failures,
    blockedUntil: delayMs > 0 ? now + delayMs : 0,
  };
  writeState(next);
  return { ...next, delayMs };
}

/** Zera o contador após um login bem-sucedido. */
export function resetLoginAttempts(): void {
  writeState({ ...EMPTY_STATE });
}
