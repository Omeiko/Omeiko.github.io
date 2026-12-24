const encoder = new TextEncoder();
const decoder = new TextDecoder();
const MIN_ITERATIONS = 600000;
const DEFAULT_ITERATIONS = 650000;
const WISH_KEY = "christmas-wish-v2";

let activeKey = null;

function encode64(value) {
  let binary = "";
  for (const byte of new Uint8Array(value)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decode64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function deriveKey(passcode, salt, iterations) {
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(passcode),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function encrypt(key, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(JSON.stringify(value)),
  );
  return { iv: encode64(iv), data: encode64(data) };
}

async function decrypt(key, sealed) {
  const clear = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode64(sealed.iv) },
    key,
    decode64(sealed.data),
  );
  return JSON.parse(decoder.decode(clear));
}

// Run this helper locally in a browser console when the encrypted gift changes.
export async function sealGift(passcode, value, options = {}) {
  const iterations = Math.max(
    MIN_ITERATIONS,
    Number(options.iterations) || DEFAULT_ITERATIONS,
  );
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(String(passcode), salt, iterations);
  const sealed = await encrypt(key, value);
  return {
    v: 1,
    kdf: {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations,
      salt: encode64(salt),
    },
    cipher: { name: "AES-GCM", iv: sealed.iv },
    data: sealed.data,
  };
}

export async function unlock(passcode) {
  activeKey = null;
  const response = await fetch(new URL("./gift.json?v=2", import.meta.url));
  if (!response.ok) throw new Error(`Unable to load gift (${response.status})`);
  const gift = await response.json();
  const key = await deriveKey(
    String(passcode),
    decode64(gift.kdf.salt),
    Math.max(MIN_ITERATIONS, gift.kdf.iterations),
  );
  const value = await decrypt(key, { iv: gift.cipher.iv, data: gift.data });
  activeKey = key;
  return value;
}

export function hasSavedWish() {
  try {
    return Boolean(localStorage.getItem(WISH_KEY));
  } catch {
    return false;
  }
}

export async function loadSavedWish() {
  if (!activeKey) return "";
  let stored;
  try {
    stored = localStorage.getItem(WISH_KEY);
  } catch {
    return "";
  }
  if (!stored) return "";
  try {
    const value = await decrypt(activeKey, JSON.parse(stored));
    return typeof value === "string" ? value : "";
  } catch {
    return "";
  }
}

export async function saveWish(message) {
  if (!activeKey) throw new Error("Unlock the gift before saving a wish.");
  const sealed = await encrypt(activeKey, String(message));
  try {
    localStorage.setItem(WISH_KEY, JSON.stringify(sealed));
    return true;
  } catch {
    return false;
  }
}

export function forgetSavedWish() {
  try {
    localStorage.removeItem(WISH_KEY);
  } catch {
    // Private browsing may make storage unavailable.
  }
}
