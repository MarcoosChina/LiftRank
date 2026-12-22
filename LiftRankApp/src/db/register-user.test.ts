import { PASSWORD_ALGO, verifyPassword } from './password';
import { registerUser } from './repo';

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

function makeDb(existing: { id: number } | null) {
  const getFirstAsync = jest.fn().mockResolvedValue(existing);
  const runAsync = jest.fn().mockResolvedValue({ lastInsertRowId: 42, changes: 1 });
  return {
    db: { getFirstAsync, runAsync } as never,
    getFirstAsync,
    runAsync,
  };
}

describe('registerUser', () => {
  it('recusa senha curta sem consultar o banco', async () => {
    const { db, getFirstAsync, runAsync } = makeDb(null);

    const result = await registerUser(db, 'Ana', 'ana@example.com', 'curta');

    expect(result).toEqual({
      success: false,
      error: 'A senha precisa ter ao menos 8 caracteres.',
    });
    expect(getFirstAsync).not.toHaveBeenCalled();
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('recusa senha óbvia sem consultar o banco', async () => {
    const { db, getFirstAsync, runAsync } = makeDb(null);

    const result = await registerUser(db, 'Ana', 'ana@example.com', '12345678');

    expect(result).toEqual({
      success: false,
      error: 'Essa senha é muito comum ou previsível. Escolha outra.',
    });
    expect(getFirstAsync).not.toHaveBeenCalled();
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('grava apenas hash/salt/algo para uma senha válida', async () => {
    const { db, getFirstAsync, runAsync } = makeDb(null);

    const result = await registerUser(db, ' Ana ', 'ANA@example.com', 'TreinoForte#2026');

    expect(result).toEqual({ success: true, userId: 42 });
    expect(getFirstAsync).toHaveBeenCalledTimes(1);
    expect(runAsync).toHaveBeenCalledTimes(1);
    const [sql, name, email, legacyPassword, hash, salt, algo] = runAsync.mock.calls[0] as [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    expect(sql).toContain('INSERT INTO users');
    expect(name).toBe('Ana');
    expect(email).toBe('ana@example.com');
    expect(legacyPassword).toBe('');
    expect(hash).not.toContain('TreinoForte#2026');
    expect(algo).toBe(PASSWORD_ALGO);
    expect(await verifyPassword('TreinoForte#2026', { hash, salt, algo })).toBe(true);
  });

  it('informa quando o e-mail já está cadastrado', async () => {
    const { db, runAsync } = makeDb({ id: 1 });

    const result = await registerUser(db, 'Ana', 'ana@example.com', 'TreinoForte#2026');

    expect(result).toEqual({ success: false, error: 'E-mail já cadastrado.' });
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('converte erro do banco em mensagem de falha', async () => {
    const getFirstAsync = jest.fn().mockRejectedValue(new Error('falha simulada'));
    const runAsync = jest.fn();
    const db = { getFirstAsync, runAsync } as never;

    const result = await registerUser(db, 'Ana', 'ana@example.com', 'TreinoForte#2026');

    expect(result).toEqual({ success: false, error: 'falha simulada' });
    expect(runAsync).not.toHaveBeenCalled();
  });
});
