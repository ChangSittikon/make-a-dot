import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync, backup } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = { keep: 14, source: null, outDir: path.join(ROOT_DIR, 'backups') };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--keep' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isInteger(n) && n >= 1) args.keep = n;
    } else if (token === '--source' && argv[i + 1]) {
      args.source = path.resolve(argv[++i]);
    } else if (token === '--out' && argv[i + 1]) {
      args.outDir = path.resolve(argv[++i]);
    }
  }
  return args;
}

function resolveDefaultDbPath() {
  const rawUrl = process.env.DATABASE_URL?.trim();
  if (rawUrl && rawUrl.startsWith('file:')) {
    const filePart = rawUrl.slice('file:'.length).split('?')[0];
    return path.isAbsolute(filePart) ? filePart : path.resolve(ROOT_DIR, 'prisma', filePart);
  }
  return path.join(ROOT_DIR, 'prisma', 'dev.db');
}

function formatStamp(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex').toUpperCase();
}

function pruneOldBackups(outDir, keepCount) {
  const pattern = /^prisma-dev-\d{8}-\d{6}\.db$/;
  const files = fs
    .readdirSync(outDir)
    .filter((name) => pattern.test(name))
    .sort()
    .reverse();

  const removed = [];
  for (const name of files.slice(keepCount)) {
    const dbFile = path.join(outDir, name);
    const shaFile = `${dbFile}.sha256`;
    fs.unlinkSync(dbFile);
    if (fs.existsSync(shaFile)) fs.unlinkSync(shaFile);
    removed.push(name);
  }
  return removed;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const sourcePath = args.source || resolveDefaultDbPath();

  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Source SQLite DB not found: ${sourcePath}`);
  }

  fs.mkdirSync(args.outDir, { recursive: true });
  const stamp = formatStamp(new Date());
  const destName = `prisma-dev-${stamp}.db`;
  const destPath = path.join(args.outDir, destName);

  const srcDb = new DatabaseSync(sourcePath, { readOnly: true });
  try {
    await backup(srcDb, destPath);
  } finally {
    srcDb.close();
  }

  const verifyDb = new DatabaseSync(destPath, { readOnly: true });
  let integrity = 'unknown';
  try {
    const row = verifyDb.prepare('PRAGMA quick_check').get();
    integrity = row ? String(Object.values(row)[0]) : 'unknown';
  } finally {
    verifyDb.close();
  }

  if (integrity !== 'ok') {
    fs.unlinkSync(destPath);
    throw new Error(`SQLite quick_check failed: ${integrity}`);
  }

  const hash = sha256File(destPath);
  const shaPath = `${destPath}.sha256`;
  fs.writeFileSync(shaPath, `${hash}  ${destName}\n`, 'utf8');

  const sizeBytes = fs.statSync(destPath).size;
  const pruned = pruneOldBackups(args.outDir, args.keep);

  console.log(
    JSON.stringify(
      {
        ok: true,
        sourcePath,
        backupPath: destPath,
        sha256: hash,
        sizeBytes,
        integrity,
        keep: args.keep,
        pruned,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('[backup-db] ERROR:', err.message);
  process.exit(1);
});
