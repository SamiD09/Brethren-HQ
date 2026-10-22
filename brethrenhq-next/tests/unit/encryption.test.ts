import { describe, it, expect } from 'vitest';
import { encryptToken, decryptToken } from '@/server/encryption';

describe('Token Encryption & Security Suite (AES-256-GCM)', () => {
  const testKey = 'test_secret_key_minimum_32_characters_for_unit_tests!';
  const alternateKey = 'different_secret_key_for_testing_isolation_32_chars!';
  const sampleToken = 'figma_personal_access_token_abcdef1234567890';

  it('Performs clean encryption and decryption round-trip', () => {
    const { encrypted, keyVersion } = encryptToken(sampleToken, testKey);
    expect(keyVersion).toBe(1);
    expect(encrypted.startsWith('enc:v1:')).toBe(true);

    const decrypted = decryptToken(encrypted, testKey);
    expect(decrypted).toBe(sampleToken);
  });

  it('Produces randomized IVs for identical plaintexts (nondeterministic ciphertext)', () => {
    const enc1 = encryptToken(sampleToken, testKey).encrypted;
    const enc2 = encryptToken(sampleToken, testKey).encrypted;
    expect(enc1).not.toBe(enc2);
    expect(decryptToken(enc1, testKey)).toBe(sampleToken);
    expect(decryptToken(enc2, testKey)).toBe(sampleToken);
  });

  it('Detects tampering in ciphertext and refuses decryption', () => {
    const { encrypted } = encryptToken(sampleToken, testKey);
    const parts = encrypted.split(':');
    // Tamper with the last character of ciphertext
    const ciphertext = parts[4];
    const tamperedLastChar = ciphertext.endsWith('0') ? '1' : '0';
    const tamperedCiphertext = ciphertext.slice(0, -1) + tamperedLastChar;
    parts[4] = tamperedCiphertext;
    const tamperedEncrypted = parts.join(':');

    expect(() => decryptToken(tamperedEncrypted, testKey)).toThrow(/tampered/i);
  });

  it('Detects tampering in authentication tag and refuses decryption', () => {
    const { encrypted } = encryptToken(sampleToken, testKey);
    const parts = encrypted.split(':');
    // Tamper with the authentication tag (part 3)
    const tag = parts[3];
    const tamperedTag = (tag[0] === 'a' ? 'b' : 'a') + tag.slice(1);
    parts[3] = tamperedTag;
    const tamperedEncrypted = parts.join(':');

    expect(() => decryptToken(tamperedEncrypted, testKey)).toThrow(/tampered/i);
  });

  it('Fails decryption when using an incorrect secret key', () => {
    const { encrypted } = encryptToken(sampleToken, testKey);
    expect(() => decryptToken(encrypted, alternateKey)).toThrow(/tampered/i);
  });

  it('Rejects malformed or legacy ciphertext missing the enc:v header', () => {
    expect(() => decryptToken('gAAAAABl-fake-fernet-token', testKey)).toThrow(/version header/i);
    expect(() => decryptToken('random-unstructured-string', testKey)).toThrow(/version header/i);
  });

  it('Gracefully handles empty strings', () => {
    expect(encryptToken('', testKey).encrypted).toBe('');
    expect(decryptToken('', testKey)).toBe('');
  });
});
