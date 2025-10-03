import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('Falta la variable JWT_SECRET');

const secret = new TextEncoder().encode(JWT_SECRET);

export async function signToken(payload: { [key: string]: string }): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1d')
    .sign(secret);
}

export async function verifyToken(token: string): Promise<any> {
  const { payload } = await jwtVerify(token, secret);
  return payload;
}

const username = process.env.AUTH_USERNAME;
const passwordHash = process.env.AUTH_PASSWORD_HASH;

if (!username || !passwordHash) {
  throw new Error('Faltan AUTH_USERNAME o AUTH_PASSWORD_HASH');
}

export const AUTH_CREDENTIALS = {
  username,
  passwordHash,
};
