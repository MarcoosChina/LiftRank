import type { SQLiteDatabase } from 'expo-sqlite';

import { createTestDb, insertTestUser } from '../test-utils/sqlite';
import { migrateDbIfNeeded } from './migrate';
import {
  addCardio,
  addSet,
  addToPlan,
  deleteSession,
  getCardioForDay,
  getDailyVolume,
  getExerciseProgression,
  getLastSet,
  getPlan,
  getSessions,
  getSetsForDay,
  getStats,
  getWeeklySummary,
  savePlanChanges,
} from './repo';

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

const openDatabases: { close: () => void }[] = [];

function openTestDb() {
  const testDb = createTestDb();
  openDatabases.push(testDb);
  return testDb.db;
}

async function getExercises(db: SQLiteDatabase) {
  const strength = await db.getAllAsync<{ id: number; name: string }>(
    "SELECT id, name FROM exercises WHERE kind = 'strength' ORDER BY id LIMIT 2",
  );
  const cardio = await db.getFirstAsync<{ id: number; name: string }>(
    "SELECT id, name FROM exercises WHERE kind = 'cardio' ORDER BY id LIMIT 1",
  );
  if (strength.length < 2 || !cardio) throw new Error('catálogo não foi semeado');
  return { strength, cardio };
}

describe('isolamento entre contas (SQLite real)', () => {
  afterEach(() => {
    for (const testDb of openDatabases.splice(0)) {
      testDb.close();
    }
  });

  it('isola plano, séries, cardio e estatísticas entre duas contas, incluindo o usuário padrão', async () => {
    const db = openTestDb();
    await migrateDbIfNeeded(db);

    const { strength, cardio } = await getExercises(db);
    const strengthId = strength[0].id;
    const cardioId = cardio.id;
    const date = '2026-12-01';

    const guestId = await insertTestUser(db, 'Convidado', 'convidado@local');
    const anaId = await insertTestUser(db, 'Ana', 'ana@example.com');
    expect(guestId).toBe(1);
    expect(anaId).toBe(2);

    // Escrita: cada conta grava no próprio user_id, inclusive no mesmo dia/exercício.
    await expect(addToPlan(db, 1, strengthId, guestId)).resolves.toBe(true);
    await expect(addToPlan(db, 1, strengthId, anaId)).resolves.toBe(true);
    await expect(addToPlan(db, 1, cardioId, anaId)).resolves.toBe(true);
    await expect(addToPlan(db, 2, strengthId, anaId)).resolves.toBe(true);

    await addSet(db, date, strengthId, 50, 10, guestId);
    await addSet(db, date, strengthId, 80, 5, anaId);
    await addCardio(db, date, cardioId, 20, guestId);
    await addCardio(db, date, cardioId, 45, anaId);

    // Plano: cada conta só enxerga o próprio; chamada sem userId usa a conta 1.
    const guestPlan = await getPlan(db, 1, guestId);
    const anaPlanDay1 = await getPlan(db, 1, anaId);
    const anaPlanDay2 = await getPlan(db, 2, anaId);
    expect(guestPlan.map((entry) => entry.exercise_id)).toEqual([strengthId]);
    expect(anaPlanDay1.map((entry) => entry.exercise_id).sort()).toEqual(
      [strengthId, cardioId].sort(),
    );
    expect(anaPlanDay2.map((entry) => entry.exercise_id)).toEqual([strengthId]);
    await expect(getPlan(db, 1)).resolves.toEqual(guestPlan);

    // Séries e cardio do dia: sem vazamento entre as contas.
    const guestSets = await getSetsForDay(db, date, guestId);
    const anaSets = await getSetsForDay(db, date, anaId);
    expect(guestSets).toMatchObject([{ exercise_id: strengthId, weight: 50, reps: 10 }]);
    expect(anaSets).toMatchObject([{ exercise_id: strengthId, weight: 80, reps: 5 }]);
    await expect(getSetsForDay(db, date)).resolves.toEqual(guestSets);

    const guestCardio = await getCardioForDay(db, date, guestId);
    const anaCardio = await getCardioForDay(db, date, anaId);
    expect(guestCardio).toMatchObject([{ exercise_id: cardioId, minutes: 20 }]);
    expect(anaCardio).toMatchObject([{ exercise_id: cardioId, minutes: 45 }]);
    await expect(getCardioForDay(db, date)).resolves.toEqual(guestCardio);

    // Histórico, último set e progressão.
    const guestSessions = await getSessions(db, guestId);
    const anaSessions = await getSessions(db, anaId);
    expect(guestSessions).toMatchObject([
      { date, volume: 500, reps: 10, cardio_minutes: 20 },
    ]);
    expect(anaSessions).toMatchObject([
      { date, volume: 400, reps: 5, cardio_minutes: 45 },
    ]);
    await expect(getSessions(db)).resolves.toEqual(guestSessions);

    await expect(getLastSet(db, strengthId, guestId)).resolves.toEqual({ weight: 50, reps: 10 });
    await expect(getLastSet(db, strengthId, anaId)).resolves.toEqual({ weight: 80, reps: 5 });
    await expect(getLastSet(db, strengthId)).resolves.toEqual({ weight: 50, reps: 10 });

    await expect(getExerciseProgression(db, strengthId, guestId)).resolves.toMatchObject([
      { date, maxWeight: 50, totalVolume: 500 },
    ]);
    await expect(getExerciseProgression(db, strengthId, anaId)).resolves.toMatchObject([
      { date, maxWeight: 80, totalVolume: 400 },
    ]);
    await expect(getExerciseProgression(db, strengthId)).resolves.toEqual(
      await getExerciseProgression(db, strengthId, guestId),
    );

    // Estatísticas, volume diário e resumo semanal.
    const guestStats = await getStats(db, null, guestId);
    const anaStats = await getStats(db, null, anaId);
    expect(guestStats).toMatchObject({
      volume: 500,
      reps: 10,
      cardioMinutes: 20,
      sessions: 1,
    });
    expect(guestStats.perExercise).toMatchObject([
      { name: strength[0].name, series: 1, volume: 500, maxWeight: 50 },
    ]);
    expect(anaStats).toMatchObject({
      volume: 400,
      reps: 5,
      cardioMinutes: 45,
      sessions: 1,
    });
    expect(anaStats.perExercise).toMatchObject([
      { name: strength[0].name, series: 1, volume: 400, maxWeight: 80 },
    ]);
    await expect(getStats(db, null)).resolves.toEqual(guestStats);

    const from = '2026-12-01';
    const to = '2026-12-07';
    await expect(getDailyVolume(db, from, to, guestId)).resolves.toEqual([
      { date, volume: 500 },
    ]);
    await expect(getDailyVolume(db, from, to, anaId)).resolves.toEqual([
      { date, volume: 400 },
    ]);
    await expect(getDailyVolume(db, from, to)).resolves.toEqual(
      await getDailyVolume(db, from, to, guestId),
    );

    await expect(getWeeklySummary(db, from, guestId)).resolves.toEqual({
      workouts: 1,
      plannedDays: 1,
      consistency: 100,
      strengthDelta: null,
    });
    await expect(getWeeklySummary(db, from, anaId)).resolves.toEqual({
      workouts: 1,
      plannedDays: 2,
      consistency: 50,
      strengthDelta: null,
    });
    await expect(getWeeklySummary(db, from)).resolves.toEqual(
      await getWeeklySummary(db, from, guestId),
    );

    // Escrita: alterar o plano da Ana não mexe no plano do usuário padrão.
    const anaStrengthPlan = anaPlanDay1.find((entry) => entry.exercise_id === strengthId);
    if (!anaStrengthPlan) throw new Error('plano da Ana não encontrado');
    await savePlanChanges(
      db,
      [
        {
          weekday: 1,
          changes: { removedPlanIds: [anaStrengthPlan.id], addedExerciseIds: [] },
        },
      ],
      anaId,
    );
    await expect(getPlan(db, 1, guestId)).resolves.toEqual(guestPlan);
    await expect(getPlan(db, 1, anaId)).resolves.toMatchObject([
      { weekday: 1, exercise_id: cardioId },
    ]);

    // Escrita: apagar a sessão da Ana não apaga a sessão nem os sets/cardio do padrão.
    const anaSessionId = anaSessions[0].id;
    await deleteSession(db, anaSessionId);
    await expect(getSessions(db, anaId)).resolves.toEqual([]);
    await expect(getSetsForDay(db, date, anaId)).resolves.toEqual([]);
    await expect(getCardioForDay(db, date, anaId)).resolves.toEqual([]);
    await expect(getSessions(db, guestId)).resolves.toEqual(guestSessions);
    await expect(getSetsForDay(db, date, guestId)).resolves.toEqual(guestSets);
    await expect(getCardioForDay(db, date, guestId)).resolves.toEqual(guestCardio);
  });

  it('não vaza dados de uma conta com registros para outra conta vazia', async () => {
    const db = openTestDb();
    await migrateDbIfNeeded(db);

    const { strength, cardio } = await getExercises(db);
    const strengthId = strength[0].id;
    const cardioId = cardio.id;
    const date = '2026-12-01';

    const ownerId = await insertTestUser(db, 'Bruno', 'bruno@example.com');
    const emptyId = await insertTestUser(db, 'Carla', 'carla@example.com');

    await addToPlan(db, 1, strengthId, ownerId);
    await addSet(db, date, strengthId, 70, 8, ownerId);
    await addCardio(db, date, cardioId, 30, ownerId);

    await expect(getPlan(db, 1, emptyId)).resolves.toEqual([]);
    await expect(getSetsForDay(db, date, emptyId)).resolves.toEqual([]);
    await expect(getCardioForDay(db, date, emptyId)).resolves.toEqual([]);
    await expect(getSessions(db, emptyId)).resolves.toEqual([]);
    await expect(getLastSet(db, strengthId, emptyId)).resolves.toBeNull();
    await expect(getExerciseProgression(db, strengthId, emptyId)).resolves.toEqual([]);
    await expect(getDailyVolume(db, '2026-12-01', '2026-12-07', emptyId)).resolves.toEqual([]);
    await expect(getStats(db, null, emptyId)).resolves.toEqual({
      volume: 0,
      reps: 0,
      cardioMinutes: 0,
      sessions: 0,
      perExercise: [],
    });
    await expect(getWeeklySummary(db, date, emptyId)).resolves.toEqual({
      workouts: 0,
      plannedDays: 0,
      consistency: 0,
      strengthDelta: null,
    });
  });
});
