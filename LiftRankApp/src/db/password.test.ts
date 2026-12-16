import {
  constantTimeEquals,
  generateSalt,
  HASH_BYTES,
  hashPassword,
  LEGACY_PASSWORD_ALGO,
  LEGACY_PBKDF2_V2_ALGO,
  LEGACY_PBKDF2_V2_ITERATIONS,
  LEGACY_PBKDF2_V3_ALGO,
  LEGACY_PBKDF2_V3_ITERATIONS,
  PASSWORD_ALGO,
  PBKDF2_ITERATIONS,
  SALT_BYTES,
  verifyPassword,
} from './password';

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

describe('password hashing', () => {
  it('valida a senha correta', async () => {
    const stored = await hashPassword('senha-secreta');

    await expect(verifyPassword('senha-secreta', stored)).resolves.toBe(true);
  });

  it('rejeita a senha incorreta', async () => {
    const stored = await hashPassword('senha-secreta');

    await expect(verifyPassword('senha-errada', stored)).resolves.toBe(false);
  });

  it('não armazena a senha em texto puro', async () => {
    const stored = await hashPassword('senha-secreta');

    expect(stored.hash).not.toContain('senha-secreta');
    expect(stored.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(stored.algo).toBe(PASSWORD_ALGO);
  });

  it('gera hashes diferentes para a mesma senha com salts diferentes', async () => {
    const first = await hashPassword('mesma-senha');
    const second = await hashPassword('mesma-senha');

    expect(first.salt).not.toBe(second.salt);
    expect(first.hash).not.toBe(second.hash);
  });

  it('é determinístico quando o salt é informado', async () => {
    const salt = '0123456789abcdef0123456789abcdef';
    const first = await hashPassword('mesma-senha', salt);
    const second = await hashPassword('mesma-senha', salt);

    expect(first.hash).toBe(second.hash);
    expect(first.salt).toBe(salt);
  });

  it('rejeita hash com algoritmo desconhecido', async () => {
    const stored = await hashPassword('senha-secreta');

    await expect(
      verifyPassword('senha-secreta', { ...stored, algo: 'algo-inexistente' }),
    ).resolves.toBe(false);
  });

  it('rejeita hash ausente', async () => {
    await expect(
      verifyPassword('senha-secreta', { hash: '', salt: '', algo: '' }),
    ).resolves.toBe(false);
  });

  it('é compatível com PBKDF2-HMAC-SHA256 (vetor conferido com Node)', async () => {
    const nodeCrypto = jest.requireActual('crypto');
    const password = 'senha-secreta';
    const salt = '000102030405060708090a0b0c0d0e0f';
    const saltBytes = Uint8Array.from({ length: 16 }, (_, i) => i);
    const expected = nodeCrypto
      .pbkdf2Sync(password, saltBytes, PBKDF2_ITERATIONS, HASH_BYTES, 'sha256')
      .toString('hex');

    const stored = await hashPassword(password, salt);

    expect(stored.algo).toBe(PASSWORD_ALGO);
    expect(stored.hash).toBe(expected);
    await expect(verifyPassword(password, stored)).resolves.toBe(true);
  });

  it('valida contas no formato legado sha256-salt-v1', async () => {
    const nodeCrypto = jest.requireActual('crypto');
    const password = 'senha-legada';
    const salt = '0123456789abcdef0123456789abcdef';
    const hash = nodeCrypto
      .createHash('sha256')
      .update(`${LEGACY_PASSWORD_ALGO}:${salt}:${password}`, 'utf8')
      .digest('hex');

    await expect(
      verifyPassword(password, { hash, salt, algo: LEGACY_PASSWORD_ALGO }),
    ).resolves.toBe(true);
    await expect(
      verifyPassword('senha-errada', { hash, salt, algo: LEGACY_PASSWORD_ALGO }),
    ).resolves.toBe(false);
  });

  it('valida contas na versão anterior pbkdf2-sha256-v3', async () => {
    const nodeCrypto = jest.requireActual('crypto');
    const password = 'senha-v3';
    const salt = '000102030405060708090a0b0c0d0e0f';
    const saltBytes = Uint8Array.from({ length: 16 }, (_, i) => i);
    const hash = nodeCrypto
      .pbkdf2Sync(password, saltBytes, LEGACY_PBKDF2_V3_ITERATIONS, HASH_BYTES, 'sha256')
      .toString('hex');

    await expect(
      verifyPassword(password, { hash, salt, algo: LEGACY_PBKDF2_V3_ALGO }),
    ).resolves.toBe(true);
    await expect(
      verifyPassword('senha-errada', { hash, salt, algo: LEGACY_PBKDF2_V3_ALGO }),
    ).resolves.toBe(false);
  });

  it('valida contas na versão anterior pbkdf2-sha256-v2', async () => {
    const nodeCrypto = jest.requireActual('crypto');
    const password = 'senha-v2';
    const salt = '000102030405060708090a0b0c0d0e0f';
    const saltBytes = Uint8Array.from({ length: 16 }, (_, i) => i);
    const hash = nodeCrypto
      .pbkdf2Sync(password, saltBytes, LEGACY_PBKDF2_V2_ITERATIONS, HASH_BYTES, 'sha256')
      .toString('hex');

    await expect(
      verifyPassword(password, { hash, salt, algo: LEGACY_PBKDF2_V2_ALGO }),
    ).resolves.toBe(true);
    await expect(
      verifyPassword('senha-errada', { hash, salt, algo: LEGACY_PBKDF2_V2_ALGO }),
    ).resolves.toBe(false);
  });

  it('rejeita salt malformado e algoritmo desconhecido ao gerar hash', async () => {
    await expect(hashPassword('senha', 'xyz')).rejects.toThrow('Salt inválido.');
    await expect(
      hashPassword('senha', '0123456789abcdef0123456789abcdef', 'algo-inexistente'),
    ).rejects.toThrow('Algoritmo de senha não suportado.');
  });

  it('rejeita hash atual com salt malformado', async () => {
    const stored = await hashPassword('senha-secreta');

    await expect(
      verifyPassword('senha-secreta', { ...stored, salt: 'xyz' }),
    ).resolves.toBe(false);
  });
});

describe('generateSalt', () => {
  it('retorna o tamanho esperado em hexadecimal e valores distintos', async () => {
    const first = await generateSalt();
    const second = await generateSalt();

    expect(first).toMatch(new RegExp(`^[0-9a-f]{${SALT_BYTES * 2}}$`));
    expect(first).not.toBe(second);
  });
});

describe('constantTimeEquals', () => {
  it('compara strings iguais e diferentes', () => {
    expect(constantTimeEquals('abc', 'abc')).toBe(true);
    expect(constantTimeEquals('abc', 'abd')).toBe(false);
    expect(constantTimeEquals('abc', 'abcd')).toBe(false);
  });
});
