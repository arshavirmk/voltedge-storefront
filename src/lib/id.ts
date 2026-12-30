const ORDER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function getCrypto(): Crypto | undefined {
  return typeof globalThis.crypto !== "undefined" ? globalThis.crypto : undefined;
}

export function randomString(length: number, alphabet: string): string {
  const chars: string[] = [];
  const cryptoApi = getCrypto();
  if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
    const values = new Uint32Array(length);
    cryptoApi.getRandomValues(values);
    for (let i = 0; i < length; i += 1) {
      chars.push(alphabet[values[i] % alphabet.length]);
    }
    return chars.join("");
  }
  for (let i = 0; i < length; i += 1) {
    chars.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
  }
  return chars.join("");
}

export function makeId(prefix: string): string {
  return `${prefix}_${randomString(12, "abcdefghijklmnopqrstuvwxyz0123456789")}`;
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80);
}

export function createUniqueSlug(base: string, existingSlugs: Iterable<string>): string {
  const taken = new Set(existingSlugs);
  const root = slugify(base) || "product";
  if (!taken.has(root)) return root;
  let suffix = 2;
  while (taken.has(`${root}-${suffix}`)) suffix += 1;
  return `${root}-${suffix}`;
}

export function generateOrderNumber(
  existingOrderNumbers: Iterable<string>,
  now: Date = new Date(),
): string {
  const taken = new Set(existingOrderNumbers);
  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = `VE-${year}${month}${day}-${randomString(4, ORDER_ALPHABET)}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `VE-${year}${month}${day}-${randomString(8, ORDER_ALPHABET)}`;
}
