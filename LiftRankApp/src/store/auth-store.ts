import * as SecureStore from 'expo-secure-store';
import { AsyncStorage } from 'expo-sqlite/kv-store';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';
import { create } from 'zustand';

import { getUserById, type User } from '../db/repo';

/** Chave nova no armazenamento seguro (SecureStore não aceita `:`). */
export const AUTH_STORAGE_KEY = 'liftrank.auth-session.v1';

/** Chave antiga no `kv-store`; usada só para migrar a sessão já existente. */
export const LEGACY_AUTH_STORAGE_KEY = 'liftrank:auth-session';

export type AuthStatus = 'loading' | 'unauthenticated' | 'authenticated' | 'guest';
export type AuthMode = 'account' | 'guest';

/** Tempo sem uso que encerra a sessão de conta (7 dias). */
export const SESSION_IDLE_TIMEOUT_MS = 7 * 24 * 60 * 60 * 1000;

type StoredAccountSession = {
  version: 1;
  mode: 'account';
  userId: number;
  /** Epoch ms do último uso; ausente em sessões do formato anterior ao S-16. */
  lastActiveAt?: number;
};
type StoredGuestSession = { version: 1; mode: 'guest' };
type StoredSession = StoredAccountSession | StoredGuestSession;

interface AuthState {
  /** `loading` só existe durante a restauração inicial da sessão. */
  status: AuthStatus;
  userId: number | null;
  userName: string | null;
  userEmail: string | null;
  signIn: (user: User) => Promise<void>;
  enterGuestMode: () => Promise<void>;
  signOut: () => Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Lê e valida o registro mínimo salvo no SecureStore (sem dados de senha). */
export function parseStoredSession(raw: string | null): StoredSession | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || value.version !== 1) return null;
    if (value.mode === 'guest') return { version: 1, mode: 'guest' };
    if (value.mode === 'account' && Number.isInteger(value.userId) && Number(value.userId) > 0) {
      if (
        value.lastActiveAt !== undefined &&
        (typeof value.lastActiveAt !== 'number' ||
          !Number.isFinite(value.lastActiveAt) ||
          value.lastActiveAt <= 0)
      ) {
        return null;
      }
      return {
        version: 1,
        mode: 'account',
        userId: Number(value.userId),
        ...(typeof value.lastActiveAt === 'number' ? { lastActiveAt: value.lastActiveAt } : {}),
      };
    }
  } catch {
    // Registro corrompido: será descartado pela restauração.
  }
  return null;
}

/** Sessões sem `lastActiveAt` são do formato anterior e ainda não expiram. */
export function isAccountSessionExpired(
  lastActiveAt: number | undefined,
  now = Date.now(),
): boolean {
  if (lastActiveAt === undefined) return false;
  return now - lastActiveAt >= SESSION_IDLE_TIMEOUT_MS;
}

function accountSessionRecord(userId: number, now: number): StoredAccountSession {
  return { version: 1, mode: 'account', userId, lastActiveAt: now };
}

/** Migra o formato antigo do Zustand persistido no `kv-store`. */
export function parseLegacySession(raw: string | null): StoredAccountSession | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    const state = isRecord(value) && isRecord(value.state) ? value.state : value;
    if (!isRecord(state)) return null;
    if (Number.isInteger(state.userId) && Number(state.userId) > 0) {
      return { version: 1, mode: 'account', userId: Number(state.userId) };
    }
  } catch {
    // Formato antigo inválido: será removido.
  }
  return null;
}

function canUseSecureStore() {
  return Platform.OS === 'android' || Platform.OS === 'ios';
}

async function readPersistedSession(): Promise<string | null> {
  if (!canUseSecureStore()) return AsyncStorage.getItemSync(AUTH_STORAGE_KEY);
  return SecureStore.getItemAsync(AUTH_STORAGE_KEY);
}

async function writePersistedSession(raw: string): Promise<void> {
  if (!canUseSecureStore()) {
    AsyncStorage.setItemSync(AUTH_STORAGE_KEY, raw);
    return;
  }
  await SecureStore.setItemAsync(AUTH_STORAGE_KEY, raw);
}

async function deletePersistedSession(): Promise<void> {
  if (!canUseSecureStore()) {
    AsyncStorage.removeItemSync(AUTH_STORAGE_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(AUTH_STORAGE_KEY);
}

function removeLegacySession() {
  try {
    AsyncStorage.removeItemSync(LEGACY_AUTH_STORAGE_KEY);
  } catch (error) {
    if (__DEV__) console.warn('[auth] falha ao remover sessão antiga', error);
  }
}

async function removePersistedSessionSafely() {
  try {
    await deletePersistedSession();
  } catch (error) {
    if (__DEV__) console.warn('[auth] falha ao remover sessão segura', error);
  }
}

function unauthenticatedState(): Pick<AuthState, 'status' | 'userId' | 'userName' | 'userEmail'> {
  return {
    status: 'unauthenticated',
    userId: null,
    userName: null,
    userEmail: null,
  };
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'loading',
  userId: null,
  userName: null,
  userEmail: null,

  signIn: async (user) => {
    if (!Number.isInteger(user.id) || user.id <= 0) return;
    const record = accountSessionRecord(user.id, Date.now());
    try {
      await writePersistedSession(JSON.stringify(record));
    } catch (error) {
      if (__DEV__) console.warn('[auth] falha ao persistir sessão', error);
      // Nunca cai para armazenamento desprotegido; a sessão vale só enquanto o app estiver aberto.
      await removePersistedSessionSafely();
    }
    removeLegacySession();
    set({
      status: 'authenticated',
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
    });
  },

  enterGuestMode: async () => {
    const record: StoredGuestSession = { version: 1, mode: 'guest' };
    try {
      await writePersistedSession(JSON.stringify(record));
    } catch (error) {
      if (__DEV__) console.warn('[auth] falha ao persistir modo convidado', error);
      await removePersistedSessionSafely();
    }
    removeLegacySession();
    set({
      status: 'guest',
      userId: null,
      userName: null,
      userEmail: null,
    });
  },

  signOut: async () => {
    // Limpa primeiro o estado em memória; o componente já desmonta as telas privadas.
    set(unauthenticatedState());
    removeLegacySession();
    await removePersistedSessionSafely();
  },
}));

let restorePromise: Promise<void> | null = null;

async function restoreSession(db: SQLiteDatabase): Promise<void> {
  let raw: string | null = null;
  try {
    raw = await readPersistedSession();
  } catch (error) {
    if (__DEV__) console.warn('[auth] falha ao ler sessão segura', error);
    removeLegacySession();
    useAuthStore.setState(unauthenticatedState());
    return;
  }

  let record = parseStoredSession(raw);
  if (raw !== null && record === null) {
    // Registro inválido/corrompido: descarta para não tentar restaurar lixo.
    await removePersistedSessionSafely();
  }

  if (record === null) {
    let legacyRaw: string | null = null;
    try {
      legacyRaw = AsyncStorage.getItemSync(LEGACY_AUTH_STORAGE_KEY);
    } catch (error) {
      if (__DEV__) console.warn('[auth] falha ao ler sessão antiga', error);
    }
    removeLegacySession();
    const legacy = parseLegacySession(legacyRaw);
    if (legacy) {
      try {
        const user = await getUserById(db, legacy.userId);
        if (user) {
          await writePersistedSession(
            JSON.stringify(accountSessionRecord(user.id, Date.now())),
          );
          useAuthStore.setState({
            status: 'authenticated',
            userId: user.id,
            userName: user.name,
            userEmail: user.email,
          });
          return;
        }
      } catch (error) {
        if (__DEV__) console.warn('[auth] falha ao migrar sessão antiga', error);
      }
    }
    useAuthStore.setState(unauthenticatedState());
    return;
  }

  if (record.mode === 'guest') {
    useAuthStore.setState({
      status: 'guest',
      userId: null,
      userName: null,
      userEmail: null,
    });
    return;
  }

  if (isAccountSessionExpired(record.lastActiveAt)) {
    // Ficou 7 dias ou mais sem uso: encerra a sessão e volta para o login.
    await removePersistedSessionSafely();
    useAuthStore.setState(unauthenticatedState());
    return;
  }

  try {
    const user = await getUserById(db, record.userId);
    if (!user) {
      // A conta pode ter sido apagada direto no banco; a sessão deixa de valer.
      await removePersistedSessionSafely();
      useAuthStore.setState(unauthenticatedState());
      return;
    }
    // Renova o último uso (e migra sessões antigas sem `lastActiveAt`).
    try {
      await writePersistedSession(
        JSON.stringify(accountSessionRecord(user.id, Date.now())),
      );
    } catch (error) {
      if (__DEV__) console.warn('[auth] falha ao atualizar sessão', error);
    }
    useAuthStore.setState({
      status: 'authenticated',
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
    });
  } catch (error) {
    if (__DEV__) console.warn('[auth] falha ao validar sessão', error);
    useAuthStore.setState(unauthenticatedState());
  }
}

/**
 * Renova o instante do último uso da sessão de conta. Chamado quando o app
 * vai para segundo plano; o modo convidado não expira e não é gravado aqui.
 */
export async function touchAuthSession(now = Date.now()): Promise<void> {
  const { status, userId } = useAuthStore.getState();
  if (status !== 'authenticated' || !userId) return;
  try {
    await writePersistedSession(JSON.stringify(accountSessionRecord(userId, now)));
  } catch (error) {
    if (__DEV__) console.warn('[auth] falha ao atualizar atividade da sessão', error);
  }
}

/**
 * Verifica a sessão de conta ao voltar ao primeiro plano. Se ficou 7 dias ou
 * mais sem uso, faz logout local (limpa o SecureStore e volta ao login);
 * caso contrário, renova o último uso. Devolve `true` se expirou.
 */
export async function checkAuthSessionExpiry(now = Date.now()): Promise<boolean> {
  const { status, userId } = useAuthStore.getState();
  if (status !== 'authenticated' || !userId) return false;

  let raw: string | null = null;
  try {
    raw = await readPersistedSession();
  } catch (error) {
    if (__DEV__) console.warn('[auth] falha ao verificar expiração da sessão', error);
    return false;
  }

  const record = parseStoredSession(raw);
  if (!record || record.mode !== 'account' || record.userId !== userId) return false;

  if (!isAccountSessionExpired(record.lastActiveAt, now)) {
    await touchAuthSession(now);
    return false;
  }

  const current = useAuthStore.getState();
  if (current.status === 'authenticated' && current.userId === userId) {
    await current.signOut();
    return true;
  }
  return false;
}

/**
 * Restaura a sessão uma única vez. Chamadas concorrentes reaproveitam a mesma
 * promessa, evitando leituras/validações duplicadas na inicialização.
 */
export function restoreAuthSession(db: SQLiteDatabase): Promise<void> {
  if (useAuthStore.getState().status !== 'loading') return Promise.resolve();
  if (restorePromise) return restorePromise;
  restorePromise = restoreSession(db).finally(() => {
    restorePromise = null;
  });
  return restorePromise;
}
