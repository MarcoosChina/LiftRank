import { deleteUser } from './repo';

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

function makeDb(changes = 1) {
  const runAsync = jest.fn().mockResolvedValue({ lastInsertRowId: 0, changes });
  return { db: { runAsync } as never, runAsync };
}

describe('deleteUser', () => {
  it.each([0, -1, 1.5, Number.NaN])('recusa id inválido (%p) sem tocar no banco', async (id) => {
    const { db, runAsync } = makeDb();

    const result = await deleteUser(db, id);

    expect(result).toEqual({ success: false, error: 'Conta inválida.' });
    expect(runAsync).not.toHaveBeenCalled();
  });

  it('apaga o usuário pela chave primária com consulta parametrizada', async () => {
    const { db, runAsync } = makeDb(1);

    const result = await deleteUser(db, 7);

    expect(result).toEqual({ success: true });
    expect(runAsync).toHaveBeenCalledWith('DELETE FROM users WHERE id = ?', 7);
  });

  it('informa quando a conta já não existe', async () => {
    const { db } = makeDb(0);

    const result = await deleteUser(db, 7);

    expect(result).toEqual({ success: false, error: 'Conta não encontrada.' });
  });

  it('converte erro do banco em mensagem de falha', async () => {
    const runAsync = jest.fn().mockRejectedValue(new Error('falha simulada'));
    const db = { runAsync } as never;

    const result = await deleteUser(db, 7);

    expect(result).toEqual({ success: false, error: 'falha simulada' });
  });
});
