const DEV_JWT_SECRET = 'studymate-development-only-secret-change-me';
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && (!process.env.JWT_SECRET || process.env.JWT_SECRET === DEV_JWT_SECRET)) {
  throw new Error('JWT_SECRET must be set to a strong value in production');
}

const maxAgeDays = Number(process.env.COOKIE_MAX_AGE_DAYS) || 7;

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET || DEV_JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookie: {
    name: process.env.COOKIE_NAME || 'studymate_session',
    maxAgeMs: maxAgeDays * 24 * 60 * 60 * 1000,
    options: {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE
        ? process.env.COOKIE_SECURE === 'true'
        : isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: maxAgeDays * 24 * 60 * 60 * 1000,
    },
  },
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
