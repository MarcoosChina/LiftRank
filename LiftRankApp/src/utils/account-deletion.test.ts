import * as SecureStore from 'expo-secure-store';
import type { SQLiteDatabase } from 'expo-sqlite';
import { AsyncStorage } from 'expo-sqlite/kv-store';

import { migrateDbIfNeeded } from '../db/migrate';
import { AUTH_STORAGE_KEY, LEGACY_AUTH_STORAGE_KEY, useAuthStore } from '../store/auth-store';
import { countRows, createTestDb, insertTestUser } from '../test-utils/sqlite';
import { deleteAccount } from './account-deletion';

jest.mock('expo-crypto', () => {
  const nodeCrypto = jest.requireActual('crypto');

  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    CryptoEncoding: { HEX: 'hex' },
    digestStringAsync: async (_algorithm: string, data: string) =>
      nodeCrypto.createHash('sha256').update(data, 'utf8').digest('hex'),
    getRandomBytesAsync: async (byteCount: number) =>
      new Uint8Array(nodeCrypto.randomBytes(byteCount)),
  };
});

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

const secureStore = new Map<string, string>();
const getItemAsync = SecureStore.getItemAsync as jest.Mock;
const setItemAsync = SecureStore.setItemAsync as jest.Mock;
const deleteItemAsync = SecureStore.deleteItemAsync as jest.Mock;
const getItemSync = AsyncStorage.getItemSync as jest.Mock;
const setItemSync = AsyncStorage.setItemSync as jest.Mock;
const removeItemSync = AsyncStorage.removeItemSync as jest.Mock;

const openDatabases: { close: () => void }[] = [];

function openTestDb() {
  const testDb = createTestDb();
  openDatabases.push(testDb);
  return testDb.db;
}

async function seedUserData(
  db: SQLiteDatabase,
  userId: number,
  date: string,
  strengthExerciseId: number,
  cardioExerciseId: number,
) {
  await db.runAsync(
    'INSERT INTO plan (user_id, weekday, exercise_id) VALUES (?, ?, ?)',
    userId,
    1,
    strengthExerciseId,
  );
  const session = await db.runAsync(
    'INSERT INTO sessions (user_id, date, created_at) VALUES (?, ?, ?)',
    userId,
    date,
    1,
  );
  const sessionId = session.lastInsertRowId;
  await db.runAsync(
    'INSERT INTO sets (session_id, exercise_id, weight, reps, created_at) VALUES (?, ?, ?, ?, ?)',
    sessionId,
    strengthExerciseId,
    50,
    10,
    1,
  );
  await db.runAsync(
    'INSERT INTO sets (session_id, exercise_id, weight, reps, created_at) VALUES (?, ?, ?, ?, ?)',
    sessionId,
    strengthExerciseId,
    60,
    8,
    2,
  );
  await db.runAsync(
    'INSERT INTO cardio (session_id, exercise_id, minutes, created_at) VALUES (?, ?, ?, ?)',
    sessionId,
    cardioExerciseId,
    15,
    3,
  );
  return sessionId;
}

describe('deleteAccount (SQLite real)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    secureStore.clear();

    getItemAsync.mockImplementation(async (key: string) => secureStore.get(key) ?? null);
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
  });

  afterEach(() => {
    for (const raw of openDatabases.splice(0)) {
      raw.close();
    }
  });

  it('apaga dados em cascata, preserva outra conta e limpa a sessão', async () => {
    const db = openTestDb();
    await migrateDbIfNeeded(db);

    const strength = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM exercises WHERE kind = 'strength' ORDER BY id LIMIT 1",
    );
    const cardio = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM exercises WHERE kind = 'cardio' ORDER BY id LIMIT 1",
    );
    if (!strength || !cardio) throw new Error('catálogo de exercícios não foi semeado');

    const anaId = await insertTestUser(db, 'Ana', 'ana@example.com');
    const brunoId = await insertTestUser(db, 'Bruno', 'bruno@example.com');
    const anaSessionId = await seedUserData(db, anaId, '2026-12-01', strength.id, cardio.id);
    const brunoSessionId = await seedUserData(db, brunoId, '2026-12-01', strength.id, cardio.id);

    await useAuthStore.getState().signIn({
      id: anaId,
      name: 'Ana',
      email: 'ana@example.com',
    });
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(true);

    const result = await deleteAccount(db, anaId);

    expect(result).toEqual({ success: true });
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM users WHERE id = ?', anaId)).toBe(0);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM plan WHERE user_id = ?', anaId)).toBe(0);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?', anaId)).toBe(0);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM sets WHERE session_id = ?', anaSessionId)).toBe(0);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM cardio WHERE session_id = ?', anaSessionId)).toBe(0);

    // Nenhuma linha órfã da Ana sobrou nas tabelas filhas.
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM sets')).toBe(2);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM cardio')).toBe(1);

    // A conta e os dados do Bruno continuam intactos.
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM users WHERE id = ?', brunoId)).toBe(1);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM plan WHERE user_id = ?', brunoId)).toBe(1);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?', brunoId)).toBe(1);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM sets WHERE session_id = ?', brunoSessionId)).toBe(2);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM cardio WHERE session_id = ?', brunoSessionId)).toBe(1);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM exercises')).toBe(27);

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

  it('mantém a sessão e os dados quando a conta não existe', async () => {
    const db = openTestDb();
    await migrateDbIfNeeded(db);

    const strength = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM exercises WHERE kind = 'strength' ORDER BY id LIMIT 1",
    );
    const cardio = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM exercises WHERE kind = 'cardio' ORDER BY id LIMIT 1",
    );
    if (!strength || !cardio) throw new Error('catálogo de exercícios não foi semeado');

    const brunoId = await insertTestUser(db, 'Bruno', 'bruno@example.com');
    const brunoSessionId = await seedUserData(db, brunoId, '2026-12-01', strength.id, cardio.id);

    await useAuthStore.getState().signIn({
      id: brunoId,
      name: 'Bruno',
      email: 'bruno@example.com',
    });

    const result = await deleteAccount(db, 9999);

    expect(result).toEqual({ success: false, error: 'Conta não encontrada.' });
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM users WHERE id = ?', brunoId)).toBe(1);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM plan WHERE user_id = ?', brunoId)).toBe(1);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?', brunoId)).toBe(1);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM sets WHERE session_id = ?', brunoSessionId)).toBe(2);
    expect(await countRows(db, 'SELECT COUNT(*) AS n FROM cardio WHERE session_id = ?', brunoSessionId)).toBe(1);
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(secureStore.has(AUTH_STORAGE_KEY)).toBe(true);
  });
});
