const username = process.env.AUTH_USERNAME;
const passwordHash = process.env.AUTH_PASSWORD_HASH;

if (!username || !passwordHash) {
  throw new Error('Faltan las variables de entorno AUTH_USERNAME o AUTH_PASSWORD_HASH');
}

export const AUTH_CREDENTIALS = {
  username,
  passwordHash,
};
