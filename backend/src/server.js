import 'dotenv/config';
import app from './app.js';
import { config } from './config.js';
import { prisma } from './db/prisma.js';

const server = app.listen(config.port, () => {
  console.log(`StudyMate API listening on http://localhost:${config.port} (${config.env})`);
});

let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n${signal} received, shutting down gracefully...`);

  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
