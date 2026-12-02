/**
 * Computes hexadecimal SHA-256 of a browser File object via Web Crypto API.
 * Note: This is strictly a client-side optimization hint; backend verifies actual SHA-256.
 */
export async function computeFileSha256Hex(file) {
  if (!file || !window?.crypto?.subtle) return null;
  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
    const bytes = Array.from(new Uint8Array(hashBuffer));
    return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}
