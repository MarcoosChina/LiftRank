import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import {
  CryptoDigestAlgorithm,
  CryptoEncoding,
  digestStringAsync,
  getRandomBytesAsync,
} from 'expo-crypto';

/**
 * Versionamento do algoritmo de hash. Novos formatos devem usar um novo
 * identificador para permitir rehash transparente no login.
 */
export const PASSWORD_ALGO = 'pbkdf2-sha256-v4';

/** Formato antigo (SHA-256 rápido), mantido só para validar e migrar contas. */
export const LEGACY_PASSWORD_ALGO = 'sha256-salt-v1';

/** PBKDF2 da versão v3 (50 mil iterações), mantido para verificar contas. */
export const LEGACY_PBKDF2_V3_ALGO = 'pbkdf2-sha256-v3';

/** PBKDF2 da versão v2 (210 mil iterações), mantido para verificar contas. */
export const LEGACY_PBKDF2_V2_ALGO = 'pbkdf2-sha256-v2';

/** 16 bytes de salt aleatório (32 caracteres em hex). */
export const SALT_BYTES = 16;

/** 32 bytes de chave derivada (64 caracteres em hex). */
export const HASH_BYTES = 32;

/**
 * Custo do PBKDF2-HMAC-SHA256. O `expo-crypto` do SDK 58 não oferece PBKDF2
 * nativo, então o cálculo roda em JS/Hermes: 10 mil iterações equilibram
 * segurança e tempo de login no aparelho. Aumentar o custo exige uma nova
 * versão de `PASSWORD_ALGO` para que o rehash aconteça no próximo login.
 */
export const PBKDF2_ITERATIONS = 10_000;

/** Custos antigos, necessários para validar contas que já migraram. */
export const LEGACY_PBKDF2_V3_ITERATIONS = 50_000;
export const LEGACY_PBKDF2_V2_ITERATIONS = 210_000;

/** Tempo máximo de trabalho síncrono antes de devolver o controle à interface. */
export const PBKDF2_ASYNC_TICK = 50;

/** Tamanho mínimo para novas senhas (cadastro e alteração). */
export const PASSWORD_MIN_LENGTH = 8;

/** Senhas comuns ou óbvias bloqueadas ao criar ou trocar a senha. */
const OBVIOUS_PASSWORDS = new Set([
  '12345678',
  '123456789',
  '1234567890',
  '87654321',
  '11111111',
  '00000000',
  'password',
  'password1',
  'password123',
  'senha123',
  'senha1234',
  'senha12345',
  'qwertyui',
  'qwertyuiop',
  'qwerty123',
  'asdfghjk',
  'asdfghjkl',
  'zxcvbnm',
  'zxcvbnm1',
  'abcdefgh',
  'abcd1234',
  'letmein1',
  'admin123',
  'bemvindo',
  'bemvindo1',
  'liftrank',
  'liftrank1',
  'liftrank123',
  'treino123',
  'academia',
  'academia1',
  'musculacao',
  'brasil123',
  'mudar123',
  'iloveyou',
]);

const OBVIOUS_SEQUENCES = [
  '0123456789',
  'abcdefghijklmnopqrstuvwxyz',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
];

function isObviousPassword(password: string): boolean {
  const normalized = password.trim().toLowerCase();
  if (OBVIOUS_PASSWORDS.has(normalized)) {
    return true;
  }
  if (/^(.)\1+$/.test(normalized)) {
    return true;
  }
  return OBVIOUS_SEQUENCES.some((sequence) => {
    const reversed = [...sequence].reverse().join('');
    return normalized === sequence || normalized === reversed;
  });
}

/**
 * Valida uma nova senha (cadastro e troca). Retorna a mensagem de erro ou
 * `null`. O login não aplica esta regra para não bloquear contas antigas com
 * senha curta; elas continuam válidas e migram de hash no próximo login.
 */
export function validatePassword(password: string): string | null {
  if (password.trim().length < PASSWORD_MIN_LENGTH) {
    return `A senha precisa ter ao menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }
  if (isObviousPassword(password)) {
    return 'Essa senha é muito comum ou previsível. Escolha outra.';
  }
  return null;
}

export interface PasswordHash {
  hash: string;
  salt: string;
  algo: string;
}

function toHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) {
    out += byte.toString(16).padStart(2, '0');
  }
  return out;
}

function fromHex(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    return null;
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export async function generateSalt(): Promise<string> {
  const bytes = await getRandomBytesAsync(SALT_BYTES);
  return toHex(bytes);
}

async function legacyDigest(salt: string, password: string): Promise<string> {
  return digestStringAsync(
    CryptoDigestAlgorithm.SHA256,
    `${LEGACY_PASSWORD_ALGO}:${salt}:${password}`,
    { encoding: CryptoEncoding.HEX },
  );
}

async function pbkdf2Digest(
  password: string,
  salt: string,
  iterations: number,
): Promise<string | null> {
  const saltBytes = fromHex(salt);
  if (!saltBytes) {
    return null;
  }
  const derived = await pbkdf2Async(sha256, password, saltBytes, {
    c: iterations,
    dkLen: HASH_BYTES,
    asyncTick: PBKDF2_ASYNC_TICK,
  });
  return toHex(derived);
}

async function computeHash(
  algo: string,
  salt: string,
  password: string,
): Promise<string | null> {
  if (algo === PASSWORD_ALGO) {
    return pbkdf2Digest(password, salt, PBKDF2_ITERATIONS);
  }
  if (algo === LEGACY_PBKDF2_V3_ALGO) {
    return pbkdf2Digest(password, salt, LEGACY_PBKDF2_V3_ITERATIONS);
  }
  if (algo === LEGACY_PBKDF2_V2_ALGO) {
    return pbkdf2Digest(password, salt, LEGACY_PBKDF2_V2_ITERATIONS);
  }
  if (algo === LEGACY_PASSWORD_ALGO) {
    return legacyDigest(salt, password);
  }
  return null;
}

/**
 * Gera o hash de uma senha. Sem salt informado, um salt novo é criado —
 * necessário em cadastro e em troca de senha.
 */
export async function hashPassword(
  password: string,
  salt?: string,
  algo: string = PASSWORD_ALGO,
): Promise<PasswordHash> {
  const usedSalt = salt ?? (await generateSalt());
  const hash = await computeHash(algo, usedSalt, password);
  if (hash === null) {
    throw new Error(
      algo === PASSWORD_ALGO ? 'Salt inválido.' : 'Algoritmo de senha não suportado.',
    );
  }
  return { hash, salt: usedSalt, algo };
}

/** Comparação em tempo constante para não vazar informação por timing. */
export function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** Valida uma senha contra um hash armazenado. */
export async function verifyPassword(
  password: string,
  stored: PasswordHash,
): Promise<boolean> {
  if (!stored.hash || !stored.salt || !stored.algo) {
    return false;
  }
  try {
    const computed = await computeHash(stored.algo, stored.salt, password);
    if (computed === null) {
      return false;
    }
    return constantTimeEquals(computed, stored.hash);
  } catch {
    // Hash/salt corrompido ou formato desconhecido deve negar o acesso.
    return false;
  }
}
