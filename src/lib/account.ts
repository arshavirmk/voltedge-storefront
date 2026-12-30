export const DEMO_DIGEST_PREFIX = "demo-v1:";

// Non-cryptographic local obfuscation. Demo accounts live entirely in this browser
// and this digest is not intended to protect real credentials.
function cyrb53(input: string, seed: number): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export function createDemoPasswordDigest(password: string): string {
  const salted = `voltedge-demo::${password}`;
  const first = cyrb53(salted, 0x9e3779b9).toString(16).padStart(14, "0");
  const second = cyrb53(`${salted}::2`, 0x85ebca6b).toString(16).padStart(14, "0");
  return `${DEMO_DIGEST_PREFIX}${first}${second}`;
}

export function verifyDemoPassword(password: string, digest: string): boolean {
  const candidate = createDemoPasswordDigest(password);
  if (candidate.length !== digest.length) return false;
  let mismatch = 0;
  for (let i = 0; i < candidate.length; i += 1) {
    mismatch |= candidate.charCodeAt(i) ^ digest.charCodeAt(i);
  }
  return mismatch === 0;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

export function normalizePhone(phone: string): string {
  return phone.trim();
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15 && /^[+()\-.\s\d]+$/.test(trimmed);
}
