/// <reference types="node" />
import type { SQLiteDatabase } from 'expo-sqlite';
import { DatabaseSync } from 'node:sqlite';

function normalizeParams(params: unknown[]) {
  const values = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
  return values as (string | number | null)[];
}

/**
 * Adaptador mínimo da API assíncrona do `expo-sqlite` sobre o SQLite real
 * do Node (`node:sqlite`), usado só em testes de integração.
 */
export function createTestDb() {
  const raw = new DatabaseSync(':memory:');

  const execAsync = async (sql: string) => {
    raw.exec(sql);
  };
  const runAsync = async (sql: string, ...params: unknown[]) => {
    const result = raw.prepare(sql).run(...normalizeParams(params));
    return {
      lastInsertRowId: Number(result.lastInsertRowid),
      changes: Number(result.changes),
    };
  };
  const getFirstAsync = async <T>(sql: string, ...params: unknown[]) =>
    (raw.prepare(sql).get(...normalizeParams(params)) as T | undefined) ?? null;
  const getAllAsync = async <T>(sql: string, ...params: unknown[]) =>
    raw.prepare(sql).all(...normalizeParams(params)) as T[];

  const withTransactionAsync = async (task: () => Promise<void>) => {
    raw.exec('BEGIN');
    try {
      await task();
      raw.exec('COMMIT');
    } catch (error) {
      raw.exec('ROLLBACK');
      throw error;
    }
  };

  const transaction = { runAsync, getFirstAsync, getAllAsync };
  const db = {
    execAsync,
    runAsync,
    getFirstAsync,
    getAllAsync,
    withTransactionAsync,
    withExclusiveTransactionAsync: async (
      task: (transactionDb: SQLiteDatabase) => Promise<void>,
    ) => {
      raw.exec('BEGIN');
      try {
        await task(transaction as unknown as SQLiteDatabase);
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };

  return { db: db as unknown as SQLiteDatabase, close: () => raw.close() };
}

export async function countRows(
  db: SQLiteDatabase,
  sql: string,
  ...params: (string | number)[]
) {
  const row = await db.getFirstAsync<{ n: number }>(sql, ...params);
  return row?.n ?? 0;
}

export async function insertTestUser(db: SQLiteDatabase, name: string, email: string) {
  const result = await db.runAsync(
    `INSERT INTO users (name, email, password, password_hash, password_salt, password_algo, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    name,
    email,
    '',
    '',
    '',
    '',
    1,
  );
  return result.lastInsertRowId;
}
