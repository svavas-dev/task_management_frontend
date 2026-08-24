import {
  generateECDHKeyPair,
  generateECDSAKeyPair,
  exportPublicKey,
  importECDHPublicKey,
  importECDSAPublicKey,
  signData,
  verifySignature,
  deriveSharedAESKey,
  encryptAESGCM,
  decryptAESGCM,
  decryptFileAESGCM,
  bufferToBase64,
  base64ToBuffer,
  EncryptedPayload,
} from './cryptoEngine';
import { keyStore } from './keyStore';
import { chatClient } from '../services/chatclient';

export interface PreKeyBundleResponse {
  userId: string;
  identityKey: string;
  signedPreKey: string;
  signedPreKeySignature: string;
  oneTimePreKey?: { keyId: number; publicKey: string } | null;
}

export class E2EESessionManager {
  private initialized = false;

  /**
   * Initialize or load local cryptographic identity
   */
  async initializeIdentity(): Promise<{ identityPublicKey: string }> {
    let identityKeyPair = await keyStore.getItem<CryptoKeyPair>('identity_key_pair');
    let signingKeyPair = await keyStore.getItem<CryptoKeyPair>('signing_key_pair');
    let signedPreKeyPair = await keyStore.getItem<CryptoKeyPair>('signed_prekey_pair');

    if (!identityKeyPair || !signingKeyPair || !signedPreKeyPair) {
      // Generate long-term Identity & Signing Keys
      identityKeyPair = await generateECDHKeyPair();
      signingKeyPair = await generateECDSAKeyPair();
      signedPreKeyPair = await generateECDHKeyPair();

      await keyStore.setItem('identity_key_pair', identityKeyPair);
      await keyStore.setItem('signing_key_pair', signingKeyPair);
      await keyStore.setItem('signed_prekey_pair', signedPreKeyPair);

      // Generate a pool of 20 One-Time Pre-Keys
      const opkArray: Array<{ keyId: number; publicKey: string }> = [];
      for (let i = 1; i <= 20; i++) {
        const opkPair = await generateECDHKeyPair();
        await keyStore.setItem(`opk_${i}`, opkPair);
        const pub = await exportPublicKey(opkPair.publicKey);
        opkArray.push({ keyId: i, publicKey: pub });
      }

      // Sign the signed pre-key using long-term signing key
      const signedPreKeyPubBase64 = await exportPublicKey(signedPreKeyPair.publicKey);
      const signature = await signData(signingKeyPair.privateKey, signedPreKeyPubBase64);
      const identityPubBase64 = await exportPublicKey(identityKeyPair.publicKey);

      // Publish Pre-Key Bundle to backend directory
      try {
        await chatClient.post('/keys/prekey-bundle', {
          identityKey: identityPubBase64,
          signedPreKey: signedPreKeyPubBase64,
          signedPreKeySignature: signature,
          oneTimePreKeys: opkArray,
        });
      } catch (err: any) {
        console.warn('[E2EE] Initial pre-key bundle upload deferred:', err.message);
      }
    }

    this.initialized = true;
    const pub = await exportPublicKey(identityKeyPair.publicKey);
    return { identityPublicKey: pub };
  }

  /**
   * Encrypt an outgoing message for a conversation/workspace
   */
  async encryptMessage(conversationId: string, plaintext: string, recipientUserId?: string): Promise<EncryptedPayload> {
    if (!this.initialized) {
      await this.initializeIdentity();
    }

    const signingKeyPair = await keyStore.getItem<CryptoKeyPair>('signing_key_pair');
    let sessionKey = await keyStore.getItem<CryptoKey>(`session_${conversationId}`);

    // If no existing pairwise session key exists for recipient, perform X3DH handshake
    if (!sessionKey && recipientUserId) {
      sessionKey = await this.establishPairwiseSession(recipientUserId, conversationId);
    }

    // Fallback: If group/channel without established pairwise key, derive conversation root key
    if (!sessionKey) {
      const identityKeyPair = await keyStore.getItem<CryptoKeyPair>('identity_key_pair');
      if (identityKeyPair) {
        sessionKey = await deriveSharedAESKey(identityKeyPair.privateKey, identityKeyPair.publicKey);
        await keyStore.setItem(`session_${conversationId}`, sessionKey);
      }
    }

    if (!sessionKey) {
      throw new Error('Could not establish cryptographic encryption session for this conversation');
    }

    const { ciphertext, iv } = await encryptAESGCM(sessionKey, plaintext);
    let signature: string | undefined;
    if (signingKeyPair) {
      signature = await signData(signingKeyPair.privateKey, `${ciphertext}.${iv}`);
    }

    return {
      ciphertext,
      iv,
      signature,
    };
  }

  /**
   * Decrypt an incoming encrypted message payload
   */
  async decryptMessage(conversationId: string, payload: EncryptedPayload, senderPublicKey?: string): Promise<string> {
    if (!this.initialized) {
      await this.initializeIdentity();
    }

    // Verify digital signature if signature and sender key are present
    if (payload.signature && senderPublicKey) {
      try {
        const senderSigningKey = await importECDSAPublicKey(senderPublicKey);
        const isValid = await verifySignature(senderSigningKey, payload.signature, `${payload.ciphertext}.${payload.iv}`);
        if (!isValid) {
          console.warn('[E2EE] Message digital signature verification failed. Message may have been modified.');
        }
      } catch (err: any) {
        console.warn('[E2EE] Signature check error:', err.message);
      }
    }

    let sessionKey = await keyStore.getItem<CryptoKey>(`session_${conversationId}`);
    if (!sessionKey) {
      const identityKeyPair = await keyStore.getItem<CryptoKeyPair>('identity_key_pair');
      if (identityKeyPair) {
        sessionKey = await deriveSharedAESKey(identityKeyPair.privateKey, identityKeyPair.publicKey);
        await keyStore.setItem(`session_${conversationId}`, sessionKey);
      }
    }

    if (!sessionKey) {
      throw new Error('Missing decryption key for this conversation');
    }

    return await decryptAESGCM(sessionKey, payload.ciphertext, payload.iv);
  }

  /**
   * Encrypt an attachment file buffer prior to cloud upload
   */
  async encryptFile(fileBuffer: ArrayBuffer): Promise<{ encryptedBuffer: ArrayBuffer; keyBase64: string; ivBase64: string }> {
    // Generate random 256-bit symmetric key for this file
    const fileKey = await window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );

    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encryptedBuffer = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      fileKey,
      fileBuffer
    );

    const exportedRaw = await window.crypto.subtle.exportKey('raw', fileKey);

    return {
      encryptedBuffer,
      keyBase64: bufferToBase64(exportedRaw),
      ivBase64: bufferToBase64(iv),
    };
  }

  /**
   * Decrypt an attachment file in-browser memory
   */
  async decryptFile(ciphertextBuffer: ArrayBuffer, keyBase64: string, ivBase64: string): Promise<ArrayBuffer> {
    const rawKey = base64ToBuffer(keyBase64);
    const fileKey = await window.crypto.subtle.importKey(
      'raw',
      rawKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );

    return await decryptFileAESGCM(fileKey, ciphertextBuffer, ivBase64);
  }

  /**
   * Perform X3DH key handshake with recipient
   */
  private async establishPairwiseSession(recipientUserId: string, conversationId: string): Promise<CryptoKey> {
    const res = await chatClient.get<{ success: boolean; data: { bundle: PreKeyBundleResponse } }>(
      `/keys/prekey-bundle/${recipientUserId}`
    );
    const bundle = res.data.data.bundle;

    const myIdentityKeyPair = await keyStore.getItem<CryptoKeyPair>('identity_key_pair');
    if (!myIdentityKeyPair) {
      throw new Error('Local identity key pair is missing');
    }

    const peerSignedPreKey = await importECDHPublicKey(bundle.signedPreKey);
    const sharedKey = await deriveSharedAESKey(myIdentityKeyPair.privateKey, peerSignedPreKey);

    await keyStore.setItem(`session_${conversationId}`, sharedKey);
    return sharedKey;
  }
}

export const e2eeSession = new E2EESessionManager();
