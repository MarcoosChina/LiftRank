import { PASSWORD_MIN_LENGTH, validatePassword } from './password';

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

const MIN_LENGTH_ERROR = `A senha precisa ter ao menos ${PASSWORD_MIN_LENGTH} caracteres.`;
const OBVIOUS_ERROR = 'Essa senha é muito comum ou previsível. Escolha outra.';

describe('validatePassword', () => {
  it('aceita senhas com 8 ou mais caracteres que não são óbvias', () => {
    expect(validatePassword('TreinoForte#2026')).toBeNull();
    expect(validatePassword('cavalo-marinho-42')).toBeNull();
    expect(validatePassword('x7Kp2mQ9')).toBeNull();
  });

  it.each(['', '1234567', 'abc123', '  abc123  '])(
    'recusa senha com menos de 8 caracteres (%p)',
    (password) => {
      expect(validatePassword(password)).toBe(MIN_LENGTH_ERROR);
    },
  );

  it.each([
    '12345678',
    '87654321',
    '00000000',
    'aaaaaaaa',
    'password',
    'PASSWORD123',
    'senha123',
    'qwertyuiop',
    'asdfghjkl',
    'abcdefgh',
    'liftrank123',
    ' 12345678 ',
  ])('recusa senha comum ou previsível (%p)', (password) => {
    expect(validatePassword(password)).toBe(OBVIOUS_ERROR);
  });
});
