import crypto from 'crypto';
import { env } from '@/lib/env';

const ALGORITHM = 'aes-256-gcm';
const CURRENT_KEY_VERSION = 1;

/**
 * Derives a 32-byte AES key from a secret string using SHA-256.
 */
function deriveKey(secret: string): Buffer {
  return crypto.createHash('sha256').update(secret).digest();
}

/**
 * Encrypts a plaintext string using AES-256-GCM.
 * Returns formatted ciphertext: `enc:v<version>:<iv_hex>:<tag_hex>:<ciphertext_hex>`
 */
export function encryptToken(plaintext: string, secretKey: string = env.ENCRYPTION_KEY): {
  encrypted: string;
  keyVersion: number;
} {
  if (!plaintext) {
    return { encrypted: '', keyVersion: CURRENT_KEY_VERSION };
  }

  const key = deriveKey(secretKey);
  const iv = crypto.randomBytes(12); // Standard 12-byte IV for GCM
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let ciphertext = cipher.update(plaintext, 'utf8', 'hex');
  ciphertext += cipher.final('hex');

  const tag = cipher.getAuthTag();

  const formatted = `enc:v${CURRENT_KEY_VERSION}:${iv.toString('hex')}:${tag.toString('hex')}:${ciphertext}`;

  return {
    encrypted: formatted,
    keyVersion: CURRENT_KEY_VERSION,
  };
}

/**
 * Decrypts an AES-256-GCM encrypted token string.
 * Throws an error if tampered, corrupted, or invalid key.
 */
export function decryptToken(encryptedString: string, secretKey: string = env.ENCRYPTION_KEY): string {
  if (!encryptedString) {
    return '';
  }

  if (!encryptedString.startsWith('enc:v')) {
    throw new Error('ENCRYPTION_ERROR: Invalid ciphertext format (missing version header)');
  }

  const parts = encryptedString.split(':');
  if (parts.length !== 5) {
    throw new Error('ENCRYPTION_ERROR: Corrupted ciphertext structure');
  }

  const [, versionStr, ivHex, tagHex, ciphertextHex] = parts;
  const version = parseInt(versionStr.replace('v', ''), 10);

  if (isNaN(version) || version < 1) {
    throw new Error('ENCRYPTION_ERROR: Unsupported key version');
  }

  const key = deriveKey(secretKey);
  const iv = Buffer.from(ivHex, 'hex');
  const tag = Buffer.from(tagHex, 'hex');

  if (iv.length !== 12) {
    throw new Error('ENCRYPTION_ERROR: Invalid IV length');
  }
  if (tag.length !== 16) {
    throw new Error('ENCRYPTION_ERROR: Invalid authentication tag length');
  }

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  try {
    let decrypted = decipher.update(ciphertextHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch {
    throw new Error('ENCRYPTION_ERROR: Decryption failed or ciphertext was tampered with');
  }
}
