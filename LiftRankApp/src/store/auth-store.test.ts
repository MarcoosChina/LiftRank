import * as SecureStore from 'expo-secure-store';
import { AsyncStorage } from 'expo-sqlite/kv-store';

import { getUserById, type User } from '../db/repo';
import {
  AUTH_STORAGE_KEY,
  checkAuthSessionExpiry,
  isAccountSessionExpired,
  LEGACY_AUTH_STORAGE_KEY,
  parseStoredSession,
  restoreAuthSession,
  SESSION_IDLE_TIMEOUT_MS,
  touchAuthSession,
  useAuthStore,
} from './auth-store';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('expo-sqlite/kv-store', () => ({
  AsyncStorage: {
    getItemSync: jest.fn(),
    setItemSync: jest.fn(),
    removeItemSync: jest.fn(),
  },
}));

jest.mock('../db/repo', () => ({
  getUserById: jest.fn(),
}));

const accountUser: User = {
  id: 2,
  name: 'Ana',
  email: 'ana@example.com',
};

const db = {} as never;
const secureStore = new Map<string, string>();

const getItemAsync = SecureStore.getItemAsync as jest.Mock;
const setItemAsync = SecureStore.setItemAsync as jest.Mock;
const deleteItemAsync = SecureStore.deleteItemAsync as jest.Mock;
const getItemSync = AsyncStorage.getItemSync as jest.Mock;
const setItemSync = AsyncStorage.setItemSync as jest.Mock;
const removeItemSync = AsyncStorage.removeItemSync as jest.Mock;
const mockedGetUserById = getUserById as jest.Mock;

const NOW = 1_700_000_000_000;
const DAY_MS = 24 * 60 * 60 * 1000;

function accountRecord(userId = accountUser.id, lastActiveAt: number | null = NOW) {
  return JSON.stringify(
    lastActiveAt === null
      ? { version: 1, mode: 'account', userId }
      : { version: 1, mode: 'account', userId, lastActiveAt },
  );
}

describe('auth session', () => {
  let warnSpy: jest.SpyInstance;
  let nowSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    secureStore.clear();
    nowSpy = jest.spyOn(Date, 'now').mockReturnValue(NOW);

    getItemAsync.mockImplementation(async (key: string) => secureStore.get(key) ?? null);
    mockedGetUserById.mockReset();
    setItemAsync.mockImplementation(async (key: string, value: string) => {
      secureStore.set(key, value);
    });
    deleteItemAsync.mockImplementation(async (key: string) => {
      secureStore.delete(key);
    });
    getItemSync.mockReturnValue(null);
    setItemSync.mockImplementation((key: string, value: string) => {
      secureStore.set(key, value);
    });
    removeItemSync.mockImplementation(() => {});

    useAuthStore.setState({
      status: 'loading',
      userId: null,
      userName: null,
      userEmail: null,
    });
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    nowSpy.mockRestore();
  });

  it('persiste apenas o id e o último uso da conta no SecureStore, sem nome, e-mail ou senha', async () => {
    await useAuthStore.getState().signIn(accountUser);

    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      userId: 2,
      userName: 'Ana',
      userEmail: 'ana@example.com',
    });
    const stored = secureStore.get(AUTH_STORAGE_KEY);
    expect(stored).toBe(accountRecord(2));
    expect(stored).not.toContain(accountUser.name);
    expect(stored).not.toContain(accountUser.email);
    expect(stored).not.toContain('senha');
    expect(removeItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
  });

  it('persiste o modo convidado sem consultar a tabela users', async () => {
    await useAuthStore.getState().enterGuestMode();

    expect(useAuthStore.getState()).toMatchObject({
      status: 'guest',
      userId: null,
      userName: null,
      userEmail: null,
    });
    expect(secureStore.get(AUTH_STORAGE_KEY)).toBe(
      JSON.stringify({ version: 1, mode: 'guest' }),
    );
    expect(mockedGetUserById).not.toHaveBeenCalled();
  });

  it('restaura uma conta válida carregando os dados do usuário no banco', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord());
    mockedGetUserById.mockResolvedValue(accountUser);

    await restoreAuthSession(db);

    expect(mockedGetUserById).toHaveBeenCalledWith(db, 2);
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      userId: 2,
      userName: 'Ana',
      userEmail: 'ana@example.com',
    });

    await restoreAuthSession(db);
    expect(getItemAsync).toHaveBeenCalledTimes(1);
  });

  it('renova o último uso ao restaurar uma sessão de conta ainda dentro do prazo', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord(2, NOW - 6 * DAY_MS));
    mockedGetUserById.mockResolvedValue(accountUser);

    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(secureStore.get(AUTH_STORAGE_KEY)).toBe(accountRecord(2));
  });

  it('encerra a sessão de conta após 7 dias sem uso', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord(2, NOW - SESSION_IDLE_TIMEOUT_MS));
    mockedGetUserById.mockResolvedValue(accountUser);

    await restoreAuthSession(db);

    expect(useAuthStore.getState()).toMatchObject({
      status: 'unauthenticated',
      userId: null,
      userName: null,
      userEmail: null,
    });
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(false);
    expect(deleteItemAsync).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
    expect(mockedGetUserById).not.toHaveBeenCalled();
  });

  it('aceita e migra sessão de conta do formato anterior sem lastActiveAt', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord(2, null));
    mockedGetUserById.mockResolvedValue(accountUser);

    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(secureStore.get(AUTH_STORAGE_KEY)).toBe(accountRecord(2));
  });

  it('não expira o modo convidado', async () => {
    secureStore.set(AUTH_STORAGE_KEY, JSON.stringify({ version: 1, mode: 'guest' }));
    nowSpy.mockReturnValue(NOW + 365 * DAY_MS);

    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('guest');
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(true);
    expect(mockedGetUserById).not.toHaveBeenCalled();
  });

  it('restaura o modo convidado sem validação no banco', async () => {
    secureStore.set(AUTH_STORAGE_KEY, JSON.stringify({ version: 1, mode: 'guest' }));

    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('guest');
    expect(mockedGetUserById).not.toHaveBeenCalled();
  });

  it('vai para o login quando não há sessão salva', async () => {
    await restoreAuthSession(db);

    expect(useAuthStore.getState()).toMatchObject({
      status: 'unauthenticated',
      userId: null,
      userName: null,
      userEmail: null,
    });
    expect(mockedGetUserById).not.toHaveBeenCalled();
    expect(removeItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
  });

  it('descarta registro corrompido ou com versão desconhecida', async () => {
    secureStore.set(AUTH_STORAGE_KEY, '{isso não é json');
    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(deleteItemAsync).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
    expect(mockedGetUserById).not.toHaveBeenCalled();

    jest.clearAllMocks();
    useAuthStore.setState({ status: 'loading' });
    secureStore.set(AUTH_STORAGE_KEY, JSON.stringify({ version: 2, mode: 'guest' }));
    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(deleteItemAsync).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
  });

  it('limpa a sessão quando a conta salva não existe mais no banco', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord(99));
    mockedGetUserById.mockResolvedValue(null);

    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(false);
    expect(deleteItemAsync).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
  });

  it('trata falha de leitura do SecureStore sem travar a abertura', async () => {
    getItemAsync.mockRejectedValueOnce(new Error('cofre indisponível'));

    await expect(restoreAuthSession(db)).resolves.toBeUndefined();

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(removeItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('trata erro do banco durante a validação sem autenticar', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord());
    mockedGetUserById.mockRejectedValueOnce(new Error('falha no sqlite'));

    await expect(restoreAuthSession(db)).resolves.toBeUndefined();

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(warnSpy).toHaveBeenCalled();
  });

  it('migra a sessão antiga do kv-store para o SecureStore e apaga a chave antiga', async () => {
    getItemSync.mockReturnValue(
      JSON.stringify({
        state: { userId: 3, userName: 'Bruno', userEmail: 'bruno@example.com' },
        version: 0,
      }),
    );
    mockedGetUserById.mockResolvedValue({
      id: 3,
      name: 'Bruno',
      email: 'bruno@example.com',
    });

    await restoreAuthSession(db);

    expect(getItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
    expect(mockedGetUserById).toHaveBeenCalledWith(db, 3);
    expect(secureStore.get(AUTH_STORAGE_KEY)).toBe(accountRecord(3));
    expect(removeItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      userId: 3,
      userName: 'Bruno',
      userEmail: 'bruno@example.com',
    });
  });

  it('não migra conta antiga que não existe mais e remove a chave antiga', async () => {
    getItemSync.mockReturnValue(JSON.stringify({ state: { userId: 3 }, version: 0 }));
    mockedGetUserById.mockResolvedValue(null);

    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(false);
    expect(removeItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
  });

  it('ignora sessão antiga de convidado/deslogado (userId nulo)', async () => {
    getItemSync.mockReturnValue(
      JSON.stringify({ state: { userId: null, userName: null, userEmail: null }, version: 0 }),
    );

    await restoreAuthSession(db);

    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(mockedGetUserById).not.toHaveBeenCalled();
    expect(removeItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
  });

  it('evita leituras e validações duplicadas em restaurações concorrentes', async () => {
    let resolveUser: (user: User | null) => void = () => {};
    const pending = new Promise<User | null>((resolve) => {
      resolveUser = resolve;
    });
    secureStore.set(AUTH_STORAGE_KEY, accountRecord());
    mockedGetUserById.mockReturnValue(pending);

    const first = restoreAuthSession(db);
    const second = restoreAuthSession(db);

    expect(getItemAsync).toHaveBeenCalledTimes(1);
    resolveUser(accountUser);
    await Promise.all([first, second]);
    expect(mockedGetUserById).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('logout limpa o estado em memória e remove a sessão persistida', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord());
    useAuthStore.setState({
      status: 'authenticated',
      userId: 2,
      userName: 'Ana',
      userEmail: 'ana@example.com',
    });

    await useAuthStore.getState().signOut();

    expect(useAuthStore.getState()).toMatchObject({
      status: 'unauthenticated',
      userId: null,
      userName: null,
      userEmail: null,
    });
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(false);
    expect(deleteItemAsync).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
    expect(removeItemSync).toHaveBeenCalledWith(LEGACY_AUTH_STORAGE_KEY);
  });

  it('se o SecureStore falhar ao gravar, mantém só a sessão em memória e limpa resíduo', async () => {
    secureStore.set(AUTH_STORAGE_KEY, accountRecord(99));
    setItemAsync.mockRejectedValueOnce(new Error('sem espaço'));

    await useAuthStore.getState().signIn(accountUser);

    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(false);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('valida o formato do registro persistido', () => {
    expect(parseStoredSession(accountRecord(4))).toEqual({
      version: 1,
      mode: 'account',
      userId: 4,
      lastActiveAt: NOW,
    });
    expect(parseStoredSession(accountRecord(4, null))).toEqual({
      version: 1,
      mode: 'account',
      userId: 4,
    });
    expect(parseStoredSession(JSON.stringify({ version: 1, mode: 'guest' }))).toEqual({
      version: 1,
      mode: 'guest',
    });
    expect(parseStoredSession(JSON.stringify({ version: 1, mode: 'account', userId: 0 }))).toBeNull();
    expect(parseStoredSession(JSON.stringify({ version: 1, mode: 'account', userId: 1.5 }))).toBeNull();
    expect(
      parseStoredSession(
        JSON.stringify({ version: 1, mode: 'account', userId: 4, lastActiveAt: 'hoje' }),
      ),
    ).toBeNull();
    expect(
      parseStoredSession(
        JSON.stringify({ version: 1, mode: 'account', userId: 4, lastActiveAt: 0 }),
      ),
    ).toBeNull();
    expect(parseStoredSession('')).toBeNull();
  });

  it('calcula a expiração por inatividade com limite de 7 dias', () => {
    expect(SESSION_IDLE_TIMEOUT_MS).toBe(7 * DAY_MS);
    expect(isAccountSessionExpired(undefined, NOW)).toBe(false);
    expect(isAccountSessionExpired(NOW - 6 * DAY_MS, NOW)).toBe(false);
    expect(isAccountSessionExpired(NOW - SESSION_IDLE_TIMEOUT_MS, NOW)).toBe(true);
    expect(isAccountSessionExpired(NOW - SESSION_IDLE_TIMEOUT_MS - 1, NOW)).toBe(true);
  });

  it('touchAuthSession renova o último uso apenas de conta autenticada', async () => {
    await useAuthStore.getState().enterGuestMode();
    await touchAuthSession(NOW + 1_000);
    expect(secureStore.get(AUTH_STORAGE_KEY)).toBe(
      JSON.stringify({ version: 1, mode: 'guest' }),
    );

    await useAuthStore.getState().signIn(accountUser);
    await touchAuthSession(NOW + 1_000);
    expect(secureStore.get(AUTH_STORAGE_KEY)).toBe(accountRecord(2, NOW + 1_000));
  });

  it('checkAuthSessionExpiry encerra a sessão de conta expirada ao voltar ao app', async () => {
    await useAuthStore.getState().signIn(accountUser);
    nowSpy.mockReturnValue(NOW + 8 * DAY_MS);

    const expired = await checkAuthSessionExpiry();

    expect(expired).toBe(true);
    expect(useAuthStore.getState()).toMatchObject({
      status: 'unauthenticated',
      userId: null,
      userName: null,
      userEmail: null,
    });
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(false);
    expect(deleteItemAsync).toHaveBeenCalledWith(AUTH_STORAGE_KEY);
  });

  it('checkAuthSessionExpiry renova o último uso quando ainda está dentro do prazo', async () => {
    await useAuthStore.getState().signIn(accountUser);
    nowSpy.mockReturnValue(NOW + 6 * DAY_MS);

    const expired = await checkAuthSessionExpiry();

    expect(expired).toBe(false);
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(secureStore.get(AUTH_STORAGE_KEY)).toBe(accountRecord(2, NOW + 6 * DAY_MS));
  });

  it('checkAuthSessionExpiry ignora convidado e sessão sem registro persistido', async () => {
    await useAuthStore.getState().enterGuestMode();
    expect(await checkAuthSessionExpiry(NOW + 8 * DAY_MS)).toBe(false);
    expect(useAuthStore.getState().status).toBe('guest');

    secureStore.clear();
    useAuthStore.setState({
      status: 'authenticated',
      userId: 2,
      userName: 'Ana',
      userEmail: 'ana@example.com',
    });
    expect(await checkAuthSessionExpiry(NOW + 8 * DAY_MS)).toBe(false);
    expect(useAuthStore.getState().status).toBe('authenticated');
  });
});
