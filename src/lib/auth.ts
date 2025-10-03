import { SignJWT, jwtVerify, JWTPayload } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('Falta la variable JWT_SECRET');

const secret = new TextEncoder().encode(JWT_SECRET);

export interface TokenPayload extends JWTPayload {
  username: string;
}

export async function signToken(payload: TokenPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1d')
    .sign(secret);
}

export async function verifyToken(token: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, secret);
  return payload as TokenPayload;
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
