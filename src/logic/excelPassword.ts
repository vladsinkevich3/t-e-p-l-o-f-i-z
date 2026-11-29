/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Криптографическая проверка пароля для защиты экспорта Excel (.xlsx)
 */

const SALT_HEX = 'c141610776188f88846ee1c2b8419f7b';
const EXPECTED_HASH_HEX =
  '28069ee8f25d3f79f00b4c81ed1bef5e711266cd33a1562681ffa396305a1d9f';
const PBKDF2_ITERATIONS = 100_000;
const DERIVED_KEY_BITS = 256;

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/**
 * Проверяет введенный пароль через PBKDF2-HMAC-SHA256 с постоянным временем сравнения.
 * Исходный пароль нигде не хранится в открытом виде.
 */
export async function verifyExcelPassword(candidate: string): Promise<boolean> {
  if (typeof candidate !== 'string' || candidate.length === 0) {
    return false;
  }

  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    return false;
  }

  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(candidate),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const saltBytes = hexToBytes(SALT_HEX);
  const derivedBits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    DERIVED_KEY_BITS
  );

  const actualBytes = new Uint8Array(derivedBits);
  const expectedBytes = hexToBytes(EXPECTED_HASH_HEX);
  return constantTimeEqual(actualBytes, expectedBytes);
}
