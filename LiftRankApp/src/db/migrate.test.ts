import { createTestDb, insertTestUser } from '../test-utils/sqlite';
import { migrateDbIfNeeded } from './migrate';
import { loginUser, registerUser } from './repo';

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

describe('migrateDbIfNeeded — v6 remove a coluna legada password', () => {
  it('reconstrói users sem password preservando contas, treinos e FKs', async () => {
    const { db, close } = createTestDb();
    try {
      await migrateDbIfNeeded(db);
      await db.execAsync('PRAGMA foreign_keys = ON');

      const ana = await registerUser(db, 'Ana', 'ana@example.com', 'SenhaForte#2026');
      expect(ana.success).toBe(true);
      const anaId = ana.userId as number;
      const legacyId = await insertTestUser(db, 'Bruno', 'bruno@example.com');

      await db.runAsync(
        'INSERT INTO plan (user_id, weekday, exercise_id) VALUES (?, ?, ?)',
        anaId,
        1,
        1,
      );
      const session = await db.runAsync(
        'INSERT INTO sessions (user_id, date, created_at) VALUES (?, ?, ?)',
        anaId,
        '2026-12-01',
        1000,
      );
      await db.runAsync(
        'INSERT INTO sets (session_id, exercise_id, weight, reps, created_at) VALUES (?, ?, ?, ?, ?)',
        session.lastInsertRowId,
        1,
        80,
        5,
        1000,
      );

      // Simula um banco na v5: coluna password presente e uma conta legada
      // ainda em texto puro (sem hash).
      await db.execAsync(`
        ALTER TABLE users ADD COLUMN password TEXT NOT NULL DEFAULT '';
        UPDATE users SET password = 'senha-legada' WHERE id = ${legacyId};
        PRAGMA user_version = 5;
      `);

      await migrateDbIfNeeded(db);

      const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
      expect(version?.user_version).toBe(6);

      const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(users)');
      expect(columns.map((col) => col.name)).not.toContain('password');
      expect(columns.map((col) => col.name)).toEqual(
        expect.arrayContaining([
          'id',
          'name',
          'email',
          'password_hash',
          'password_salt',
          'password_algo',
          'created_at',
        ]),
      );

      const anaRow = await db.getFirstAsync<{ id: number; email: string; password_hash: string }>(
        'SELECT id, email, password_hash FROM users WHERE id = ?',
        anaId,
      );
      expect(anaRow).toMatchObject({ id: anaId, email: 'ana@example.com' });
      expect(anaRow?.password_hash).not.toBe('');

      const legacyRow = await db.getFirstAsync<{ password_hash: string }>(
        'SELECT password_hash FROM users WHERE id = ?',
        legacyId,
      );
      expect(legacyRow?.password_hash).not.toBe('');

      await expect(loginUser(db, 'ana@example.com', 'SenhaForte#2026')).resolves.toMatchObject({
        success: true,
        user: { id: anaId, name: 'Ana', email: 'ana@example.com' },
      });
      await expect(loginUser(db, 'bruno@example.com', 'senha-legada')).resolves.toMatchObject({
        success: true,
        user: { id: legacyId, name: 'Bruno' },
      });

      const sessions = await db.getAllAsync<{ id: number }>(
        'SELECT id FROM sessions WHERE user_id = ?',
        anaId,
      );
      expect(sessions).toHaveLength(1);
      const sets = await db.getAllAsync<{ weight: number; reps: number }>(
        'SELECT weight, reps FROM sets WHERE session_id = ?',
        session.lastInsertRowId,
      );
      expect(sets).toEqual([{ weight: 80, reps: 5 }]);
      const plan = await db.getAllAsync<{ exercise_id: number }>(
        'SELECT exercise_id FROM plan WHERE user_id = ?',
        anaId,
      );
      expect(plan).toEqual([{ exercise_id: 1 }]);

      const fkViolations = await db.getAllAsync('PRAGMA foreign_key_check');
      expect(fkViolations).toEqual([]);

      // Inserção com o schema novo e exclusão em cascata continuam funcionando.
      const novo = await registerUser(db, 'Carla', 'carla@example.com', 'OutraSenha#2026');
      expect(novo.success).toBe(true);
      await db.runAsync('DELETE FROM users WHERE id = ?', anaId);
      const remainingSessions = await db.getAllAsync(
        'SELECT id FROM sessions WHERE user_id = ?',
        anaId,
      );
      expect(remainingSessions).toEqual([]);
      const remainingPlan = await db.getAllAsync('SELECT id FROM plan WHERE user_id = ?', anaId);
      expect(remainingPlan).toEqual([]);
    } finally {
      close();
    }
  });

  it('não reconstrói users quando a coluna legada já não existe', async () => {
    const { db, close } = createTestDb();
    try {
      await migrateDbIfNeeded(db);
      const userId = await insertTestUser(db, 'Ana', 'ana@example.com');

      // Força o passo da v6 em um schema que já está sem `password`.
      await db.execAsync('PRAGMA user_version = 5');
      await migrateDbIfNeeded(db);

      const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
      expect(version?.user_version).toBe(6);
      const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(users)');
      expect(columns.map((col) => col.name)).not.toContain('password');
      const row = await db.getFirstAsync<{ id: number }>('SELECT id FROM users WHERE id = ?', userId);
      expect(row).toEqual({ id: userId });
    } finally {
      close();
    }
  });
});
