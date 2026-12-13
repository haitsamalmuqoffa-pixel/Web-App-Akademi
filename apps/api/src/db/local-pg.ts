import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';
import '../env.js';

function getPgDataDir(): string {
  if (process.env.LOCAL_PG_DATA_DIR) {
    return path.resolve(process.env.LOCAL_PG_DATA_DIR);
  }
  const base = process.env.LOCALAPPDATA || os.tmpdir();
  return path.join(base, 'akademi-tm-pgdata');
}

function parsePgUrl(rawUrl: string) {
  const url = new URL(rawUrl);
  return {
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username || 'postgres'),
    password: decodeURIComponent(url.password || 'postgres'),
    database: url.pathname.replace(/^\/+/, '') || 'akademitm',
  };
}

export async function startLocalPostgres() {
  const cfg = parsePgUrl(
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/akademitm'
  );
  const databaseDir = getPgDataDir();
  const isInitialised = fs.existsSync(path.join(databaseDir, 'PG_VERSION'));

  const pg = new EmbeddedPostgres({
    databaseDir,
    user: cfg.user,
    password: cfg.password,
    port: cfg.port,
    persistent: true,
    onLog: (msg) => {
      if (process.env.LOCAL_PG_VERBOSE === 'true') console.log('[PG]', msg);
    },
    onError: (err) => {
      console.error('[PG ERROR]', err);
    },
  });

  if (!isInitialised) {
    console.log(`[Local PostgreSQL] Initializing cluster at ${databaseDir} ...`);
    await pg.initialise();
  }

  console.log(`[Local PostgreSQL] Starting PostgreSQL on 127.0.0.1:${cfg.port} ...`);
  await pg.start();

  // Ensure target database exists with UTF8 encoding (required for Arabic kitab kuning text on Windows!)
  const client = pg.getPgClient('postgres');
  await client.connect();
  try {
    const safeName = cfg.database.replace(/[^a-zA-Z0-9_]/g, '');
    const check = await client.query<{ enc: string }>(
      'SELECT pg_encoding_to_char(encoding) AS enc FROM pg_database WHERE datname = $1',
      [safeName]
    );
    if (check.rowCount === 0) {
      await client.query(
        `CREATE DATABASE "${safeName}" WITH ENCODING 'UTF8' TEMPLATE template0 LC_COLLATE 'C' LC_CTYPE 'C'`
      );
      console.log(`[Local PostgreSQL] Created UTF8 database "${safeName}".`);
    } else if (check.rows[0]?.enc !== 'UTF8') {
      console.log(
        `[Local PostgreSQL] Recreating "${safeName}" with UTF8 encoding (was ${check.rows[0]?.enc})...`
      );
      await client.query(
        `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()`,
        [safeName]
      );
      await client.query(`DROP DATABASE "${safeName}"`);
      await client.query(
        `CREATE DATABASE "${safeName}" WITH ENCODING 'UTF8' TEMPLATE template0 LC_COLLATE 'C' LC_CTYPE 'C'`
      );
      console.log(`[Local PostgreSQL] Recreated UTF8 database "${safeName}".`);
    }
  } finally {
    await client.end();
  }

  console.log(
    `[Local PostgreSQL] READY -> postgresql://${cfg.user}:****@localhost:${cfg.port}/${cfg.database}`
  );
  return pg;
}

const isMain =
  process.argv[1] &&
  (process.argv[1].endsWith('local-pg.ts') || process.argv[1].endsWith('local-pg.js'));

if (isMain) {
  startLocalPostgres()
    .then((pg) => {
      const stop = async () => {
        console.log('\n[Local PostgreSQL] Stopping cleanly...');
        try {
          await pg.stop();
        } catch {
          /* ignore */
        }
        process.exit(0);
      };
      process.on('SIGINT', () => void stop());
      process.on('SIGTERM', () => void stop());
    })
    .catch((err) => {
      console.error('[Local PostgreSQL] Failed to start:', err);
      process.exit(1);
    });
}
