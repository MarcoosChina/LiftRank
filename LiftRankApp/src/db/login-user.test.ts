import {
  hashPassword,
  LEGACY_PASSWORD_ALGO,
  LEGACY_PBKDF2_V2_ALGO,
  LEGACY_PBKDF2_V3_ALGO,
  PASSWORD_ALGO,
  verifyPassword,
} from './password';
import { loginUser } from './repo';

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

interface StoredUser {
  id: number;
  name: string;
  email: string;
  password: string;
  password_hash: string;
  password_salt: string;
  password_algo: string;
}

function makeDb(user: StoredUser | null) {
  const getFirstAsync = jest.fn().mockResolvedValue(user);
  const runAsync = jest.fn().mockResolvedValue({ lastInsertRowId: 0, changes: 1 });
  return {
    db: { getFirstAsync, runAsync } as never,
    getFirstAsync,
    runAsync,
  };
}

function legacySha256(password: string, salt: string): string {
  const nodeCrypto = jest.requireActual('crypto');
  return nodeCrypto
    .createHash('sha256')
    .update(`${LEGACY_PASSWORD_ALGO}:${salt}:${password}`, 'utf8')
    .digest('hex');
}

describe('loginUser', () => {
  it('migra hash sha256-salt-v1 para PBKDF2 no login', async () => {
    const salt = '0123456789abcdef0123456789abcdef';
    const { db, runAsync } = makeDb({
      id: 1,
      name: 'Ana',
      email: 'ana@example.com',
      password: '',
      password_hash: legacySha256('senha-antiga', salt),
      password_salt: salt,
      password_algo: LEGACY_PASSWORD_ALGO,
    });

    const result = await loginUser(db, 'ana@example.com', 'senha-antiga');

    expect(result.success).toBe(true);
    expect(runAsync).toHaveBeenCalledTimes(1);
    const [sql, hash, newSalt, algo, userId] = runAsync.mock.calls[0] as [
      string,
      string,
      string,
      string,
      number,
    ];
    expect(sql).toContain('password_hash = ?');
    expect(sql).toContain("password = ''");
    expect(algo).toBe(PASSWORD_ALGO);
    expect(userId).toBe(1);
    expect(newSalt).not.toBe(salt);
    expect(await verifyPassword('senha-antiga', { hash, salt: newSalt, algo })).toBe(true);
  });

  it('migra conta legada em texto puro no login', async () => {
    const { db, runAsync } = makeDb({
      id: 2,
      name: 'Bruno',
      email: 'bruno@example.com',
      password: 'senha-plana',
      password_hash: '',
      password_salt: '',
      password_algo: '',
    });

    const result = await loginUser(db, 'bruno@example.com', 'senha-plana');

    expect(result.success).toBe(true);
    expect(runAsync).toHaveBeenCalledTimes(1);
    const [, hash, salt, algo, userId] = runAsync.mock.calls[0] as [
      string,
      string,
      string,
      string,
      number,
    ];
    expect(algo).toBe(PASSWORD_ALGO);
    expect(userId).toBe(2);
    expect(await verifyPassword('senha-plana', { hash, salt, algo })).toBe(true);
  });

  it('migra pbkdf2-sha256-v3 para o custo atual no login', async () => {
    const salt = '0123456789abcdef0123456789abcdef';
    const stored = await hashPassword('senha-v3', salt, LEGACY_PBKDF2_V3_ALGO);
    const { db, runAsync } = makeDb({
      id: 5,
      name: 'Elisa',
      email: 'elisa@example.com',
      password: '',
      password_hash: stored.hash,
      password_salt: stored.salt,
      password_algo: stored.algo,
    });

    const result = await loginUser(db, 'elisa@example.com', 'senha-v3');

    expect(result.success).toBe(true);
    expect(runAsync).toHaveBeenCalledTimes(1);
    const [sql, hash, newSalt, algo, userId] = runAsync.mock.calls[0] as [
      string,
      string,
      string,
      string,
      number,
    ];
    expect(sql).toContain('password_hash = ?');
    expect(algo).toBe(PASSWORD_ALGO);
    expect(userId).toBe(5);
    expect(await verifyPassword('senha-v3', { hash, salt: newSalt, algo })).toBe(true);
  });

  it('migra pbkdf2-sha256-v2 para o custo atual no login', async () => {
    const salt = '0123456789abcdef0123456789abcdef';
    const stored = await hashPassword('senha-v2', salt, LEGACY_PBKDF2_V2_ALGO);
    const { db, runAsync } = makeDb({
      id: 4,
      name: 'Davi',
      email: 'davi@example.com',
      password: '',
      password_hash: stored.hash,
      password_salt: stored.salt,
      password_algo: stored.algo,
    });

    const result = await loginUser(db, 'davi@example.com', 'senha-v2');

    expect(result.success).toBe(true);
    expect(runAsync).toHaveBeenCalledTimes(1);
    const [sql, hash, newSalt, algo, userId] = runAsync.mock.calls[0] as [
      string,
      string,
      string,
      string,
      number,
    ];
    expect(sql).toContain('password_hash = ?');
    expect(algo).toBe(PASSWORD_ALGO);
    expect(userId).toBe(4);
    expect(await verifyPassword('senha-v2', { hash, salt: newSalt, algo })).toBe(true);
  });

  it('não regrava o hash quando a conta já usa o algoritmo atual', async () => {
    const stored = await hashPassword('senha-atual');
    const { db, runAsync } = makeDb({
      id: 3,
      name: 'Carla',
      email: 'carla@example.com',
      password: '',
      password_hash: stored.hash,
      password_salt: stored.salt,
      password_algo: stored.algo,
    });

    const result = await loginUser(db, 'carla@example.com', 'senha-atual');

    expect(result.success).toBe(true);
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('não migra quando a senha está errada', async () => {
    const salt = '0123456789abcdef0123456789abcdef';
    const { db, runAsync } = makeDb({
      id: 1,
      name: 'Ana',
      email: 'ana@example.com',
      password: '',
      password_hash: legacySha256('senha-antiga', salt),
      password_salt: salt,
      password_algo: LEGACY_PASSWORD_ALGO,
    });

    const result = await loginUser(db, 'ana@example.com', 'senha-errada');

    expect(result).toEqual({ success: false, error: 'Senha incorreta.' });
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('mantém o login válido quando a migração não pode ser gravada', async () => {
    const salt = '0123456789abcdef0123456789abcdef';
    const getFirstAsync = jest.fn().mockResolvedValue({
      id: 1,
      name: 'Ana',
      email: 'ana@example.com',
      password: '',
      password_hash: legacySha256('senha-antiga', salt),
      password_salt: salt,
      password_algo: LEGACY_PASSWORD_ALGO,
    });
    const runAsync = jest.fn().mockRejectedValue(new Error('banco ocupado'));
    const db = { getFirstAsync, runAsync } as never;

    const result = await loginUser(db, 'ana@example.com', 'senha-antiga');

    expect(result.success).toBe(true);
    expect(runAsync).toHaveBeenCalledTimes(1);
  });

  it('continua aceitando conta antiga com senha curta (política não bloqueia login)', async () => {
    const salt = '0123456789abcdef0123456789abcdef';
    const { db, runAsync } = makeDb({
      id: 1,
      name: 'Ana',
      email: 'ana@example.com',
      password: '',
      password_hash: legacySha256('abc', salt),
      password_salt: salt,
      password_algo: LEGACY_PASSWORD_ALGO,
    });

    const result = await loginUser(db, 'ana@example.com', 'abc');

    expect(result.success).toBe(true);
    expect(runAsync).toHaveBeenCalledTimes(1);
  });

  it('informa quando o usuário não existe', async () => {
    const { db, runAsync } = makeDb(null);

    const result = await loginUser(db, 'ninguem@example.com', 'qualquer');

    expect(result).toEqual({ success: false, error: 'Usuário não encontrado.' });
    expect(runAsync).not.toHaveBeenCalled();
  });
});
