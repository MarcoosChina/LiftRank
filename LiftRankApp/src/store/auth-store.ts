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

type StoredAccountSession = { version: 1; mode: 'account'; userId: number };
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
      return { version: 1, mode: 'account', userId: Number(value.userId) };
    }
  } catch {
    // Registro corrompido: será descartado pela restauração.
  }
  return null;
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
    const record: StoredAccountSession = { version: 1, mode: 'account', userId: user.id };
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
          await writePersistedSession(JSON.stringify(legacy));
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

  try {
    const user = await getUserById(db, record.userId);
    if (!user) {
      // A conta pode ter sido apagada direto no banco; a sessão deixa de valer.
      await removePersistedSessionSafely();
      useAuthStore.setState(unauthenticatedState());
      return;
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
