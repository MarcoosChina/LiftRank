import type { SQLiteDatabase } from 'expo-sqlite';

import { deleteUser } from '../db/repo';
import { useAuthStore } from '../store/auth-store';

/**
 * Exclui a conta no SQLite e só então limpa a sessão persistida.
 * Se a exclusão falhar, o usuário continua autenticado e vê o erro.
 */
export async function deleteAccount(
  db: SQLiteDatabase,
  userId: number,
): Promise<{ success: boolean; error?: string }> {
  const result = await deleteUser(db, userId);
  if (!result.success) {
    return result;
  }
  await useAuthStore.getState().signOut();
  return result;
}
