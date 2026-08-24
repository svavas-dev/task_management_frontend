/**
 * Native WebCrypto Cryptographic Primitives for E2EE (Zero-Knowledge)
 * - ECDH (P-256) for Key Exchange
 * - ECDSA (P-256) for Digital Signatures
 * - AES-GCM (256-bit) for Authenticated Payload & File Encryption
 * - PBKDF2 (SHA-256, 600,000 iters) for Zero-Knowledge Key Backup Derivation
 */

export interface EncryptedPayload {
  ciphertext: string; // Base64
  iv: string;         // Base64
  tag?: string;       // Included in AES-GCM ciphertext
  ephemeralKey?: string; // Base64 exported public key
  signature?: string;    // Base64 digital signature
}

export interface ExportedKeyPair {
  publicKey: string;  // Base64
  privateKey?: string; // Base64 (only for backup/export)
}

// ── ArrayBuffer & Base64 Utilities ──
export function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

export function base64ToBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer as ArrayBuffer;
}

// ── Key Pair Generation (ECDH / ECDSA) ──
export async function generateECDHKeyPair(): Promise<CryptoKeyPair> {
  return await window.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveKey', 'deriveBits']
  );
}

export async function generateECDSAKeyPair(): Promise<CryptoKeyPair> {
  return await window.crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
}

// ── Key Import / Export (SPKI / PKCS8) ──
export async function exportPublicKey(key: CryptoKey): Promise<string> {
  const exported = await window.crypto.subtle.exportKey('spki', key);
  return bufferToBase64(exported);
}

export async function exportPrivateKey(key: CryptoKey): Promise<string> {
  const exported = await window.crypto.subtle.exportKey('pkcs8', key);
  return bufferToBase64(exported);
}

export async function importECDHPublicKey(spkiBase64: string): Promise<CryptoKey> {
  const buffer = base64ToBuffer(spkiBase64);
  return await window.crypto.subtle.importKey(
    'spki',
    buffer,
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    []
  );
}

export async function importECDSAPublicKey(spkiBase64: string): Promise<CryptoKey> {
  const buffer = base64ToBuffer(spkiBase64);
  return await window.crypto.subtle.importKey(
    'spki',
    buffer,
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['verify']
  );
}

// ── Digital Signatures (ECDSA P-256 SHA-256) ──
export async function signData(privateKey: CryptoKey, data: Uint8Array | ArrayBuffer | string): Promise<string> {
  const buffer: ArrayBuffer = typeof data === 'string'
    ? (new TextEncoder().encode(data).buffer as ArrayBuffer)
    : (data instanceof ArrayBuffer ? data : (data.buffer as ArrayBuffer));

  const signature = await window.crypto.subtle.sign(
    { name: 'ECDSA', hash: { name: 'SHA-256' } },
    privateKey,
    buffer
  );
  return bufferToBase64(signature);
}

export async function verifySignature(publicKey: CryptoKey, signatureBase64: string, data: Uint8Array | ArrayBuffer | string): Promise<boolean> {
  try {
    const signature = base64ToBuffer(signatureBase64);
    const buffer: ArrayBuffer = typeof data === 'string'
      ? (new TextEncoder().encode(data).buffer as ArrayBuffer)
      : (data instanceof ArrayBuffer ? data : (data.buffer as ArrayBuffer));

    return await window.crypto.subtle.verify(
      { name: 'ECDSA', hash: { name: 'SHA-256' } },
      publicKey,
      signature,
      buffer
    );
  } catch {
    return false;
  }
}

// ── Key Agreement (ECDH + HKDF -> AES-GCM 256) ──
export async function deriveSharedAESKey(privateKey: CryptoKey, peerPublicKey: CryptoKey): Promise<CryptoKey> {
  return await window.crypto.subtle.deriveKey(
    { name: 'ECDH', public: peerPublicKey },
    privateKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// ── AES-256-GCM Symmetric Encryption & Decryption ──
export async function encryptAESGCM(key: CryptoKey, plaintext: string | Uint8Array | ArrayBuffer): Promise<{ ciphertext: string; iv: string }> {
  const ivBytes = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit standard IV
  const ivBuffer = ivBytes.buffer as ArrayBuffer;

  const dataBuffer: ArrayBuffer = typeof plaintext === 'string'
    ? (new TextEncoder().encode(plaintext).buffer as ArrayBuffer)
    : (plaintext instanceof ArrayBuffer ? plaintext : (plaintext.buffer as ArrayBuffer));

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: ivBuffer },
    key,
    dataBuffer
  );

  return {
    ciphertext: bufferToBase64(encryptedBuffer),
    iv: bufferToBase64(ivBuffer),
  };
}

export async function decryptAESGCM(key: CryptoKey, ciphertextBase64: string, ivBase64: string): Promise<string> {
  const ciphertext = base64ToBuffer(ciphertextBase64);
  const iv = base64ToBuffer(ivBase64);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  return new TextDecoder().decode(decryptedBuffer);
}

export async function decryptFileAESGCM(key: CryptoKey, ciphertextBuffer: ArrayBuffer, ivBase64: string): Promise<ArrayBuffer> {
  const iv = base64ToBuffer(ivBase64);
  return await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertextBuffer
  );
}

// ── Passphrase-Derived Zero-Knowledge Backup (PBKDF2 600,000 Iters) ──
export async function deriveBackupKey(passphrase: string, salt: Uint8Array | ArrayBuffer): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const rawKeyBuffer = enc.encode(passphrase).buffer as ArrayBuffer;
  const saltBuffer = salt instanceof ArrayBuffer ? salt : (salt.buffer as ArrayBuffer);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    rawKeyBuffer,
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 600000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}
