import {sign, decode} from 'react-native-pure-jwt';

const SECRET = 'wom-tech-test-secret';

export async function signToken(email: string): Promise<string> {
  return sign(
    { email, exp: Math.floor(Date.now() / 1000) + 3600 },
    SECRET,
    { alg: 'HS256' },
  );
}

export async function decodeToken(
  token: string,
): Promise<{ email: string; exp: number } | null> {
  try {
    const { payload } = await decode(token, SECRET, { skipValidation: false });
    return payload as { email: string; exp: number };
  } catch {
    return null;
  }
}

export async function isExpired(token: string): Promise<boolean> {
  const p = await decodeToken(token);
  if (!p) return true;
  return p.exp * 1000 < Date.now();
}
