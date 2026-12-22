import { AsyncStorage } from 'expo-sqlite/kv-store';

import {
  FAILURES_BEFORE_DELAY,
  getLoginDelayMs,
  getLoginRemainingDelayMs,
  getLoginThrottleState,
  LOGIN_ATTEMPTS_STORAGE_KEY,
  parseLoginAttemptState,
  recordFailedLoginAttempt,
  resetLoginAttempts,
} from './login-throttle';

jest.mock('expo-sqlite/kv-store', () => ({
  AsyncStorage: {
    getItemSync: jest.fn(),
    setItemSync: jest.fn(),
    removeItemSync: jest.fn(),
  },
}));

const getItemSync = AsyncStorage.getItemSync as jest.Mock;
const setItemSync = AsyncStorage.setItemSync as jest.Mock;
const removeItemSync = AsyncStorage.removeItemSync as jest.Mock;

const store = new Map<string, string>();

describe('login-throttle', () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    store.clear();

    getItemSync.mockImplementation((key: string) => store.get(key) ?? null);
    setItemSync.mockImplementation((key: string, value: string) => {
      store.set(key, value);
    });
    removeItemSync.mockImplementation((key: string) => {
      store.delete(key);
    });

    // Zera também o fallback em memória do módulo.
    resetLoginAttempts();
    jest.clearAllMocks();
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('aplica atraso crescente somente a partir da 5ª falha, com teto de 30s', () => {
    expect(FAILURES_BEFORE_DELAY).toBe(5);
    expect(getLoginDelayMs(0)).toBe(0);
    expect(getLoginDelayMs(4)).toBe(0);
    expect(getLoginDelayMs(5)).toBe(5_000);
    expect(getLoginDelayMs(6)).toBe(10_000);
    expect(getLoginDelayMs(7)).toBe(20_000);
    expect(getLoginDelayMs(8)).toBe(30_000);
    expect(getLoginDelayMs(9)).toBe(30_000);
  });

  it('conta falhas seguidas e grava o estado no kv-store', () => {
    const now = 1_000_000;

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const result = recordFailedLoginAttempt(now);
      expect(result.failures).toBe(attempt);
      expect(result.delayMs).toBe(0);
      expect(result.blockedUntil).toBe(0);
    }

    expect(store.get(LOGIN_ATTEMPTS_STORAGE_KEY)).toBe(
      JSON.stringify({ failures: 4, blockedUntil: 0 }),
    );

    const fifth = recordFailedLoginAttempt(now);
    expect(fifth).toEqual({ failures: 5, delayMs: 5_000, blockedUntil: now + 5_000 });
    expect(store.get(LOGIN_ATTEMPTS_STORAGE_KEY)).toBe(
      JSON.stringify({ failures: 5, blockedUntil: now + 5_000 }),
    );

    const sixth = recordFailedLoginAttempt(now + 5_000);
    expect(sixth).toEqual({ failures: 6, delayMs: 10_000, blockedUntil: now + 15_000 });
  });

  it('calcula o tempo restante até liberar a próxima tentativa', () => {
    const now = 2_000_000;
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      recordFailedLoginAttempt(now);
    }
    expect(getLoginRemainingDelayMs(now)).toBe(0);

    recordFailedLoginAttempt(now);
    expect(getLoginRemainingDelayMs(now)).toBe(5_000);
    expect(getLoginRemainingDelayMs(now + 2_000)).toBe(3_000);
    expect(getLoginRemainingDelayMs(now + 5_000)).toBe(0);
    expect(getLoginRemainingDelayMs(now + 60_000)).toBe(0);
  });

  it('zera o contador após login bem-sucedido', () => {
    const now = 3_000_000;
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      recordFailedLoginAttempt(now);
    }
    expect(getLoginThrottleState().failures).toBe(5);

    resetLoginAttempts();

    expect(store.has(LOGIN_ATTEMPTS_STORAGE_KEY)).toBe(false);
    expect(getLoginThrottleState()).toEqual({ failures: 0, blockedUntil: 0 });
    expect(getLoginRemainingDelayMs(now)).toBe(0);

    const next = recordFailedLoginAttempt(now);
    expect(next.failures).toBe(1);
    expect(next.delayMs).toBe(0);
  });

  it('trata registro ausente ou corrompido como contador zerado', () => {
    expect(parseLoginAttemptState(null)).toEqual({ failures: 0, blockedUntil: 0 });
    expect(parseLoginAttemptState('{')).toEqual({ failures: 0, blockedUntil: 0 });
    expect(parseLoginAttemptState('[]')).toEqual({ failures: 0, blockedUntil: 0 });
    expect(parseLoginAttemptState('{"failures":-1,"blockedUntil":0}')).toEqual({
      failures: 0,
      blockedUntil: 0,
    });
    expect(parseLoginAttemptState('{"failures":2,"blockedUntil":-5}')).toEqual({
      failures: 0,
      blockedUntil: 0,
    });

    store.set(LOGIN_ATTEMPTS_STORAGE_KEY, 'conteúdo inválido');
    expect(getLoginThrottleState()).toEqual({ failures: 0, blockedUntil: 0 });
    expect(recordFailedLoginAttempt(100).failures).toBe(1);
  });

  it('mantém o contador em memória quando o kv-store falha', () => {
    const now = 4_000_000;
    getItemSync.mockImplementation(() => {
      throw new Error('kv-store indisponível');
    });
    setItemSync.mockImplementation(() => {
      throw new Error('kv-store indisponível');
    });

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      recordFailedLoginAttempt(now);
    }

    expect(getLoginThrottleState().failures).toBe(5);
    expect(getLoginRemainingDelayMs(now)).toBe(5_000);
    expect(warnSpy).toHaveBeenCalled();
  });
});
