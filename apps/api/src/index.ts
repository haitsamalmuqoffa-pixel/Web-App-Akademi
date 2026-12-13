import { createApp } from './app.js';
import { env } from './env.js';
import { closeDatabase } from './db/index.js';

const app = createApp();

const server = app.listen(env.PORT, env.HOST, () => {
  console.log(
    `[Akademi Taufiqul Mubtadiin] Express + Drizzle + Better Auth API running at http://${env.HOST}:${env.PORT}`
  );
  console.log(`[Auth] Better Auth mounted at ${env.BETTER_AUTH_URL}/api/auth/*`);
});

async function shutdown(signal: string) {
  console.log(`\n[Server] Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
