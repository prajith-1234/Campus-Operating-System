// CampusOS AI — Authentication (stateless signed-token sessions)
// Encodes { userId, exp } into a signed token. No DB/session-store needed.

const SECRET = process.env.CAMPUOS_SESSION_SECRET ?? "campusos-ai-demo-session-secret-v1-DO-NOT-USE-IN-PROD";

async function getCryptoKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(SECRET);
  return await globalThis.crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function bufferToBase64url(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64urlToUint8Array(b64url: string): Uint8Array {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) {
    b64 += '=';
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Stateless signed token: base64(payload).base64(hmac)
export async function createSession(userId: string, role: string = "STUDENT", ttlMs = 7 * 24 * 60 * 60 * 1000): Promise<string> {
  const payload = { userId, role, exp: Date.now() + ttlMs };
  const payloadStr = JSON.stringify(payload);
  const payloadB64 = bufferToBase64url(new TextEncoder().encode(payloadStr));
  
  const key = await getCryptoKey();
  const signature = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadB64)
  );
  
  const sigB64 = bufferToBase64url(signature);
  return `${payloadB64}.${sigB64}`;
}

export async function getSession(token: string): Promise<{ userId: string, role: string } | null> {
  try {
    const [payloadB64, sigB64] = token.split(".");
    if (!payloadB64 || !sigB64) return null;
    
    const key = await getCryptoKey();
    const isValid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      base64urlToUint8Array(sigB64) as any,
      new TextEncoder().encode(payloadB64)
    );
    
    if (!isValid) return null;
    
    const payloadBytes = base64urlToUint8Array(payloadB64);
    const payloadStr = new TextDecoder().decode(payloadBytes);
    const payload = JSON.parse(payloadStr);
    
    if (!payload.userId || !payload.exp) return null;
    if (payload.exp < Date.now()) return null;
    return { userId: payload.userId, role: payload.role || "STUDENT" };
  } catch {
    return null;
  }
}

export function destroySession(_token: string): void {
  // Stateless — nothing to destroy server-side. Client clears the cookie.
}

export const SESSION_COOKIE = "campusos_session";

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const out: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k) out[k] = decodeURIComponent(v.join("="));
  }
  return out;
}
