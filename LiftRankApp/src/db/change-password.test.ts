import { hashPassword, verifyPassword } from './password';
import { changePassword } from './repo';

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

describe('changePassword', () => {
  it.each([0, -1, 1.5, Number.NaN])('recusa id inválido (%p) sem tocar no banco', async (id) => {
    const { db, getFirstAsync, runAsync } = makeDb(null);

    const result = await changePassword(db, id, 'atual', 'nova-senha');

    expect(result).toEqual({ success: false, error: 'Conta inválida.' });
    expect(getFirstAsync).not.toHaveBeenCalled();
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('recusa nova senha curta antes de consultar o banco', async () => {
    const { db, getFirstAsync, runAsync } = makeDb(null);

    const result = await changePassword(db, 7, 'atual', 'curta');

    expect(result).toEqual({
      success: false,
      error: 'A senha precisa ter ao menos 8 caracteres.',
    });
    expect(getFirstAsync).not.toHaveBeenCalled();
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('recusa nova senha óbvia antes de consultar o banco', async () => {
    const { db, getFirstAsync, runAsync } = makeDb(null);

    const result = await changePassword(db, 7, 'atual', '12345678');

    expect(result).toEqual({
      success: false,
      error: 'Essa senha é muito comum ou previsível. Escolha outra.',
    });
    expect(getFirstAsync).not.toHaveBeenCalled();
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('informa quando a conta não existe', async () => {
    const { db, runAsync } = makeDb(null);

    const result = await changePassword(db, 7, 'atual', 'nova-senha');

    expect(result).toEqual({ success: false, error: 'Conta não encontrada.' });
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('recusa a troca quando a senha atual está errada', async () => {
    const stored = await hashPassword('senha-atual');
    const { db, runAsync } = makeDb({
      password: '',
      password_hash: stored.hash,
      password_salt: stored.salt,
      password_algo: stored.algo,
    });

    const result = await changePassword(db, 7, 'senha-errada', 'nova-senha');

    expect(result).toEqual({ success: false, error: 'Senha atual incorreta.' });
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('grava o hash da nova senha quando a senha atual confere', async () => {
    const stored = await hashPassword('senha-atual');
    const { db, runAsync } = makeDb({
      password: '',
      password_hash: stored.hash,
      password_salt: stored.salt,
      password_algo: stored.algo,
    });

    const result = await changePassword(db, 7, 'senha-atual', 'nova-senha');

    expect(result).toEqual({ success: true });
    expect(runAsync).toHaveBeenCalledTimes(1);
    const [sql, hash, salt, algo, userId] = runAsync.mock.calls[0] as [
      string,
      string,
      string,
      string,
      number,
    ];
    expect(sql).toContain('password = \'\'');
    expect(userId).toBe(7);
    expect(hash).not.toContain('nova-senha');
    expect(await verifyPassword('nova-senha', { hash, salt, algo })).toBe(true);
    expect(await verifyPassword('senha-atual', { hash, salt, algo })).toBe(false);
  });

  it('aceita conta legada em texto puro e migra para hash', async () => {
    const { db, runAsync } = makeDb({
      password: 'senha-antiga',
      password_hash: '',
      password_salt: '',
      password_algo: '',
    });

    const result = await changePassword(db, 3, 'senha-antiga', 'senha-nova');

    expect(result).toEqual({ success: true });
    const [sql, hash, salt, algo] = runAsync.mock.calls[0] as [string, string, string, string];
    expect(sql).toContain('password_hash = ?');
    expect(await verifyPassword('senha-nova', { hash, salt, algo })).toBe(true);
    expect(await verifyPassword('senha-antiga', { hash, salt, algo })).toBe(false);
  });

  it('converte erro do banco em mensagem de falha', async () => {
    const getFirstAsync = jest.fn().mockRejectedValue(new Error('falha simulada'));
    const runAsync = jest.fn();
    const db = { getFirstAsync, runAsync } as never;

    const result = await changePassword(db, 7, 'atual', 'nova-senha');

    expect(result).toEqual({ success: false, error: 'falha simulada' });
    expect(runAsync).not.toHaveBeenCalled();
  });
});
