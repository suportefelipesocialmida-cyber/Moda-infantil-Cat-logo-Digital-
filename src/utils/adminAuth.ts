const EXPECTED_USER_HASH = '44c5cccb:0306135c';
const ACCEPTED_PASS_HASHES = new Set([
  '70c4bbff:5d90fc07',
  '80faa8a8:5a41221a',
]);

function hashCredential(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salted = `afk_salt_v1::${input}`;
  for (let i = 0; i < salted.length; i += 1) {
    const code = salted.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}:${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const normalizedUser = username.trim().toLowerCase();
  const normalizedPass = password.trim();
  if (!normalizedUser || !normalizedPass) {
    return false;
  }
  const userOk = hashCredential(normalizedUser) === EXPECTED_USER_HASH;
  const passOk = ACCEPTED_PASS_HASHES.has(hashCredential(normalizedPass));
  return userOk && passOk;
}
