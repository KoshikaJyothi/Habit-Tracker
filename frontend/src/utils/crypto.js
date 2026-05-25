/**
 * Secure local storage encryption utility using Web Crypto API.
 * Keeps payloads self-contained by embedding the salt, while allowing key reuse.
 */

// Helper to convert ArrayBuffer to Base64
function arrayBufferToBase64(buffer) {
  const binary = String.fromCharCode(...new Uint8Array(buffer));
  return window.btoa(binary);
}

// Helper to convert Base64 to Uint8Array
function base64ToUint8Array(base64) {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Derives an AES-GCM key from a password and salt.
 * Salt should be a Base64 string or Uint8Array.
 */
export async function deriveKeyFromPassword(password, saltBase64) {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  
  const salt = typeof saltBase64 === "string" 
    ? base64ToUint8Array(saltBase64) 
    : saltBase64;

  const baseKey = await crypto.subtle.importKey(
    "raw",
    passwordBuffer,
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Generates a random 16-byte salt as Base64.
 */
export function generateRandomSalt() {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return arrayBufferToBase64(salt);
}

/**
 * Extracts the salt from a base64 encoded payload without decrypting it.
 */
export function extractSaltFromPayload(encryptedPayloadBase64) {
  try {
    const decoder = new TextDecoder();
    const payloadBytes = base64ToUint8Array(encryptedPayloadBase64);
    const payloadStr = decoder.decode(payloadBytes);
    const payload = JSON.parse(payloadStr);
    return payload.salt || null;
  } catch (error) {
    console.error("Failed to extract salt from payload:", error);
    return null;
  }
}

/**
 * Encrypts data object using a pre-derived CryptoKey and packages the salt with it.
 * Returns a base64 string representing JSON: { salt: string, iv: string, ciphertext: string }
 */
export async function encryptDataWithKeyAndSalt(data, cryptoKey, saltBase64) {
  try {
    const encoder = new TextEncoder();
    const dataStr = JSON.stringify(data);
    const dataBuffer = encoder.encode(dataStr);

    // Generate random IV (12 bytes for AES-GCM)
    const iv = crypto.getRandomValues(new Uint8Array(12));

    // Encrypt
    const ciphertext = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      cryptoKey,
      dataBuffer
    );

    const payload = {
      salt: saltBase64,
      iv: arrayBufferToBase64(iv),
      ciphertext: arrayBufferToBase64(ciphertext),
    };

    return arrayBufferToBase64(encoder.encode(JSON.stringify(payload)));
  } catch (error) {
    console.error("Encryption failed:", error);
    throw new Error("Failed to encrypt data securely.");
  }
}

/**
 * Decrypts a base64 string payload using a pre-derived CryptoKey.
 */
export async function decryptDataWithKey(encryptedPayloadBase64, cryptoKey) {
  try {
    const decoder = new TextDecoder();
    const payloadBytes = base64ToUint8Array(encryptedPayloadBase64);
    const payloadStr = decoder.decode(payloadBytes);
    const payload = JSON.parse(payloadStr);

    const iv = base64ToUint8Array(payload.iv);
    const ciphertext = base64ToUint8Array(payload.ciphertext);

    // Decrypt
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      cryptoKey,
      ciphertext
    );

    const decryptedStr = decoder.decode(decryptedBuffer);
    return JSON.parse(decryptedStr);
  } catch (error) {
    console.error("Decryption failed:", error);
    throw new Error("Failed to decrypt data securely.");
  }
}

/**
 * Generates a verification hash to test if password is correct.
 */
export async function hashPasswordForVerification(password) {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const hashBuffer = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 50000,
      hash: "SHA-256"
    },
    baseKey,
    256
  );

  return JSON.stringify({
    salt: arrayBufferToBase64(salt),
    hash: arrayBufferToBase64(hashBuffer)
  });
}

/**
 * Verifies if entered password matches stored verification hash.
 */
export async function verifyPassword(password, storedVerificationJson) {
  try {
    const encoder = new TextEncoder();
    const stored = JSON.parse(storedVerificationJson);
    const salt = base64ToUint8Array(stored.salt);
    const expectedHash = stored.hash;

    const baseKey = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );

    const hashBuffer = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 50000,
        hash: "SHA-256"
      },
      baseKey,
      256
    );

    const actualHash = arrayBufferToBase64(hashBuffer);
    return actualHash === expectedHash;
  } catch (error) {
    console.error("Password verification error:", error);
    return false;
  }
}
