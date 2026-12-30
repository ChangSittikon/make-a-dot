import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LIVE_DB = path.join(ROOT_DIR, 'prisma', 'dev.db');
const RAMINTRA_FIXTURE =
  process.env.BOQ_FIXTURE_PATH ||
  'C:\\Users\\CHANG-PCSONSAI\\OpenBot\\Shared\\boq-bridge\\ramintra-030564-priced.bf1.json';
const RAMINTRA_V11_FIXTURE =
  'C:\\Users\\CHANG-PCSONSAI\\OpenBot\\Shared\\boq-bridge\\ramintra-030564-priced-v1.1.bf1.json';

function sha256IfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').toUpperCase();
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      srv.close((err) => (err ? reject(err) : resolve(addr.port)));
    });
    srv.on('error', reject);
  });
}

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry until ready
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for server at ${url}`);
}

function runSyncOrThrow(cmd, args, env, label) {
  const res = spawnSync(cmd, args, {
    cwd: ROOT_DIR,
    env,
    stdio: 'pipe',
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    throw new Error(`${label} failed (exit ${res.status}):\n${res.stdout}\n${res.stderr}`);
  }
  return res.stdout;
}

async function stopServer(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
  }
  await new Promise((r) => {
    const timer = setTimeout(r, 3000);
    child.once('exit', () => {
      clearTimeout(timer);
      r();
    });
  });
}

async function postJson(url, payload, headers = {}) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(payload),
  });
  return { status: res.status, data: await res.json() };
}

async function main() {
  assert.ok(fs.existsSync(RAMINTRA_FIXTURE), `Missing fixture: ${RAMINTRA_FIXTURE}`);
  const liveHashBefore = sha256IfExists(LIVE_DB);
  const rawFixture = fs.readFileSync(RAMINTRA_FIXTURE, 'utf8');
  const fixtureObj = JSON.parse(rawFixture.replace(/^\uFEFF/, ''));

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mad-boq-it-'));
  const tempDbPath = path.join(tmpDir, 'test.db');
  const tempDbUrl = `file:${tempDbPath.replace(/\\/g, '/')}`;
  const testEnv = {
    ...process.env,
    DATABASE_URL: tempDbUrl,
    AUTH_TRUST_HOST: 'true',
    AUTH_SECRET: process.env.AUTH_SECRET || 'boq-integration-test-secret-0123456789abcdef',
    ALLOW_DEMO_AUTH: 'true',
  };

  let serverProc = null;
  let passed = 0;
  const check = (name, fn) =>
    Promise.resolve()
      .then(fn)
      .then(() => {
        passed += 1;
        console.log(`[PASS] ${name}`);
      });

  try {
    console.log('[SETUP] Pushing Prisma schema to isolated temp DB...');
    runSyncOrThrow('npx', ['prisma', 'db', 'push', '--skip-generate'], testEnv, 'prisma db push');

    const req = createRequire(path.join(ROOT_DIR, 'package.json'));
    const { PrismaClient } = req('@prisma/client');
    const db = new PrismaClient({ datasources: { db: { url: tempDbUrl } } });
    const sessionToken = `boq-it-session-${crypto.randomBytes(16).toString('hex')}`;
    try {
      await db.industry.create({
        data: { name: 'ก่อสร้างและอสังหาริมทรัพย์', order: 1, macroFeePercentage: 500 },
      });
      const testUser = await db.user.create({
        data: {
          name: 'Makoto',
          email: 'integration-test@makeadot.local',
          role: 'ADMIN',
        },
      });
      await db.session.create({
        data: {
          sessionToken,
          userId: testUser.id,
          expires: new Date(Date.now() + 86_400_000),
        },
      });
    } finally {
      await db.$disconnect();
    }
    const authHeaders = { cookie: `authjs.session-token=${sessionToken}` };

    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    console.log(`[SETUP] Starting isolated next start on ${baseUrl}...`);
    const nextBin = path.join(ROOT_DIR, 'node_modules', 'next', 'dist', 'bin', 'next');
    serverProc = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)], {
      cwd: ROOT_DIR,
      env: testEnv,
      stdio: 'pipe',
    });

    let serverStderr = '';
    serverProc.stderr.on('data', (d) => {
      serverStderr += d.toString();
    });

    await waitForServer(`${baseUrl}/api/boq/import`);

    await check('POST /api/boq/import rejects invalid JSON', async () => {
      const { status } = await postJson(`${baseUrl}/api/boq/import`, { rawJson: '{bad-json' });
      assert.equal(status, 400);
    });

    await check('POST /api/boq/import rejects unpriced takeoff payload', async () => {
      const unpriced = { ...fixtureObj, priceIncluded: false, schema: 'bf1-takeoff/v1.0' };
      const { status } = await postJson(`${baseUrl}/api/boq/import`, { payload: unpriced });
      assert.equal(status, 400);
    });

    let docId = '';
    await check('POST /api/boq/import accepts real Ramintra BF-1 JSON', async () => {
      const { status, data } = await postJson(`${baseUrl}/api/boq/import`, { rawJson: rawFixture });
      assert.equal(status, 201);
      assert.equal(data.success, true);
      assert.equal(data.lineCount, 62);
      assert.equal(data.document.directCostSatang, 508733402);
      assert.equal(data.document.netTotalWithVatSatang, 661404296);
      docId = data.document.id;
    });

    await check('POST /api/boq/import is idempotent on re-import', async () => {
      const { status, data } = await postJson(`${baseUrl}/api/boq/import`, { rawJson: rawFixture });
      assert.equal(status, 201);
      assert.equal(data.document.id, docId);
      assert.equal(data.lineCount, 62);
      const listRes = await fetch(`${baseUrl}/api/boq/import`);
      const listJson = await listRes.json();
      assert.equal(listJson.documents.length, 1);
    });

    let byDivision = [];
    await check('GET /api/boq/[id] returns 12 divisions, omits rawPayloadJson, 404 on missing', async () => {
      const res = await fetch(`${baseUrl}/api/boq/${docId}`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.equal(data.byDivision.length, 12);
      assert.equal(data.defaultEscrowPlan.milestones.length, 7);
      assert.equal('rawPayloadJson' in data.document, false);
      byDivision = data.byDivision;

      const missing = await fetch(`${baseUrl}/api/boq/nonexistent-id-check`);
      assert.equal(missing.status, 404);
    });

    const makeEntries = (multiplier, dropCode = null) =>
      byDivision
        .filter((d) => d.benchmarkSatang > 0 && d.divisionCode !== dropCode)
        .map((d) => ({
          divisionCode: d.divisionCode,
          quotedLabel: d.nameTh,
          quotedAmountSatang: Math.round(d.benchmarkSatang * multiplier),
        }));

    await check('POST /api/boq/[id]/quotes rejects negative quoted amount', async () => {
      const { status } = await postJson(`${baseUrl}/api/boq/${docId}/quotes`, {
        contractorName: 'Invalid Quote',
        entries: [{ divisionCode: '02', quotedAmountSatang: -100 }],
      });
      assert.equal(status, 400);
    });

    await check('POST /api/boq/[id]/quotes detects INCOMPLETE, OVERPRICED, SUSPICIOUSLY_LOW, FAIR', async () => {
      const inc = await postJson(`${baseUrl}/api/boq/${docId}/quotes`, {
        contractorName: 'Missing Div 11',
        entries: makeEntries(1, '11'),
      });
      assert.equal(inc.status, 201);
      assert.equal(inc.data.comparison.verdictCode, 'INCOMPLETE');
      assert.equal(inc.data.comparison.missingCoreCount, 1);

      const over = await postJson(`${baseUrl}/api/boq/${docId}/quotes`, {
        contractorName: 'High Bidder',
        entries: makeEntries(1.15),
      });
      assert.equal(over.status, 201);
      assert.equal(over.data.comparison.verdictCode, 'OVERPRICED');

      const low = await postJson(`${baseUrl}/api/boq/${docId}/quotes`, {
        contractorName: 'Low Bidder',
        entries: makeEntries(0.75),
      });
      assert.equal(low.status, 201);
      assert.equal(low.data.comparison.verdictCode, 'SUSPICIOUSLY_LOW');

      const fair = await postJson(`${baseUrl}/api/boq/${docId}/quotes`, {
        contractorName: 'Exact Match',
        entries: makeEntries(1),
      });
      assert.equal(fair.status, 201);
      assert.equal(fair.data.comparison.verdictCode, 'FAIR');
      assert.equal(fair.data.comparison.variancePct, 0);
    });

    await check('POST /api/boq/[id]/escrow-plan PREVIEW conserves satang across all 5 rails', async () => {
      const rails = ['HYBRID_4_RAIL', 'BANK_TRANSFER', 'FIELD_CASH', 'USDT_SMART_VAULT', 'DOT_COIN'];
      for (const paymentMethod of rails) {
        const { status, data } = await postJson(`${baseUrl}/api/boq/${docId}/escrow-plan`, {
          paymentMethod,
          mode: 'PREVIEW',
        });
        assert.equal(status, 200);
        const sum = data.plan.milestones.reduce((acc, m) => acc + m.amountSatang, 0);
        assert.equal(sum, 508733402, `satang drift on ${paymentMethod}`);
        if (paymentMethod === 'USDT_SMART_VAULT') {
          assert.equal(data.plan.fxBufferSatang, 13228086);
        }
        if (paymentMethod === 'FIELD_CASH') {
          assert.ok(data.plan.milestones.some((m) => Boolean(m.capWarning)));
        }
        if (paymentMethod === 'DOT_COIN') {
          assert.ok(data.plan.milestones.every((m) => m.amountSatang === 0 || Boolean(m.capWarning)));
        }
      }
      const bad = await postJson(`${baseUrl}/api/boq/${docId}/escrow-plan`, {
        paymentMethod: 'UNKNOWN_RAIL',
        mode: 'PREVIEW',
      });
      assert.equal(bad.status, 400);
    });

    await check('Gate 1 Auth fails closed (401) in production when unauthenticated', async () => {
      const unauthCommit = await postJson(`${baseUrl}/api/boq/${docId}/escrow-plan`, {
        paymentMethod: 'HYBRID_4_RAIL',
        mode: 'COMMIT',
      });
      assert.equal(unauthCommit.status, 401);

      const unauthProj = await postJson(`${baseUrl}/api/projects`, {
        title: 'Unauthorized Draft',
        description: 'Should fail closed',
      });
      assert.equal(unauthProj.status, 401);

      const unauthManage = await fetch(`${baseUrl}/api/projects/manage`);
      assert.equal(unauthManage.status, 401);

      const unauthProfile = await fetch(`${baseUrl}/api/profile`);
      assert.equal(unauthProfile.status, 401);
    });

    await check('POST /api/boq/[id]/escrow-plan COMMIT is atomic and idempotent with real session', async () => {
      const first = await postJson(
        `${baseUrl}/api/boq/${docId}/escrow-plan`,
        {
          paymentMethod: 'HYBRID_4_RAIL',
          mode: 'COMMIT',
        },
        authHeaders
      );
      assert.equal(first.status, 201);
      assert.equal(first.data.alreadyExists, false);
      assert.equal(first.data.escrow.milestones.length, 7);
      const sum = first.data.escrow.milestones.reduce((acc, m) => acc + m.amountSatang, 0);
      assert.equal(sum, 508733402);

      const second = await postJson(
        `${baseUrl}/api/boq/${docId}/escrow-plan`,
        {
          paymentMethod: 'HYBRID_4_RAIL',
          mode: 'COMMIT',
        },
        authHeaders
      );
      assert.equal(second.status, 200);
      assert.equal(second.data.alreadyExists, true);
      assert.equal(second.data.projectId, first.data.projectId);
    });

    await check('POST /api/projects & POST /api/bounties persist real records with authenticated session', async () => {
      const draftRes = await postJson(
        `${baseUrl}/api/projects`,
        {
          title: 'ทดสอบบันทึกฉบับร่างจาก /project/new',
          description: 'เชื่อมฐานข้อมูลจริงพร้อม Blueprint',
          status: 'DRAFT',
          projectBlueprint: JSON.stringify({ knownDots: ['dev'], missingDots: ['design'] }),
        },
        authHeaders
      );
      assert.equal(draftRes.status, 201);
      assert.equal(draftRes.data.success, true);
      assert.ok(draftRes.data.id);

      const bountyRes = await postJson(
        `${baseUrl}/api/bounties`,
        {
          rawDescription: 'ซ่อมระบบท่อและไฟฟ้าฉุกเฉินกะดึก (LocalTab DB Test)',
          problemCategory: 'รับจบงานฉุกเฉิน 24 ชม.',
          bountyType: 'CASH',
          bountyPrizeSatang: 250000,
          impactScale: 'LOCAL',
          urgencyState: 'HOT_MISSION',
        },
        authHeaders
      );
      assert.equal(bountyRes.status, 200);
      assert.equal(bountyRes.data.success, true);
      assert.ok(bountyRes.data.problemNodeId);
    });

    let awardedQuoteId = '';
    await check('PATCH /api/boq/[id]/quotes updates SHORTLISTED/AWARDED exclusively', async () => {
      const detRes = await fetch(`${baseUrl}/api/boq/${docId}`);
      const det = await detRes.json();
      assert.ok(det.document.quotes.length >= 2);
      const q1 = det.document.quotes[0].id;
      const q2 = det.document.quotes[1].id;
      const p1 = await fetch(`${baseUrl}/api/boq/${docId}/quotes`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ quoteId: q1, status: 'AWARDED' }),
      });
      assert.equal(p1.status, 200);
      const p2 = await fetch(`${baseUrl}/api/boq/${docId}/quotes`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ quoteId: q2, status: 'AWARDED' }),
      });
      assert.equal(p2.status, 200);
      awardedQuoteId = q2;
      const checkDet = await (await fetch(`${baseUrl}/api/boq/${docId}`)).json();
      const awarded = checkDet.document.quotes.filter((q) => q.status === 'AWARDED');
      assert.equal(awarded.length, 1);
      assert.equal(awarded[0].id, awardedQuoteId);
    });

    await check('GET /api/flow/matches returns real DB matches (no fake pravatar)', async () => {
      const mRes = await fetch(`${baseUrl}/api/flow/matches`);
      assert.equal(mRes.status, 200);
      const mData = await mRes.json();
      assert.equal(mData.success, true);
      assert.ok(Array.isArray(mData.matches) && mData.matches.length >= 1);
      assert.ok(mData.matches.every((m) => !String(m.avatarUrl || '').includes('pravatar.cc')));
    });

    await check('Wave 2 Field Milestones: 401 unauth, Defect blocks release, Cash requires evidence, 2/3 releases DB', async () => {
      const activeRes = await fetch(`${baseUrl}/api/escrow/active`);
      assert.equal(activeRes.status, 200);
      const activeData = await activeRes.json();
      assert.equal(activeData.success, true);
      assert.ok(activeData.vault && activeData.vault.milestones.length >= 1);
      const m0 = activeData.vault.milestones[0];

      // Unauthenticated fail-closed
      const unauthApp = await postJson(`${baseUrl}/api/milestones/${m0.id}/approve`, {
        signerRole: 'OWNER',
        rail: 'FIELD_CASH',
      });
      assert.equal(unauthApp.status, 401);
      const unauthDef = await postJson(`${baseUrl}/api/milestones/${m0.id}/defects`, {
        title: 'Should fail closed',
        severity: 'HIGH',
      });
      assert.equal(unauthDef.status, 401);

      // Add HIGH defect -> must block approval
      const defRes = await postJson(
        `${baseUrl}/api/milestones/${m0.id}/defects`,
        { title: 'รอยร้าวผนังทดสอบ', locationNote: 'ชั้น 1', severity: 'HIGH' },
        authHeaders
      );
      assert.equal(defRes.status, 201);
      const blocked = await postJson(
        `${baseUrl}/api/milestones/${m0.id}/approve`,
        { signerRole: 'OWNER', rail: 'FIELD_CASH' },
        authHeaders
      );
      assert.equal(blocked.status, 409);

      // Fix defect
      const fixRes = await fetch(`${baseUrl}/api/milestones/${m0.id}/defects`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', ...authHeaders },
        body: JSON.stringify({ defectId: defRes.data.defect.id, status: 'FIXED' }),
      });
      assert.equal(fixRes.status, 200);

      // 1st signature (OWNER) succeeds
      const s1 = await postJson(
        `${baseUrl}/api/milestones/${m0.id}/approve`,
        { signerRole: 'OWNER', rail: 'FIELD_CASH' },
        authHeaders
      );
      assert.equal(s1.status, 201);
      assert.equal(s1.data.releasedNow, false);
      assert.equal(s1.data.approvalCount, 1);

      // 2nd signature on FIELD_CASH without evidence must block (409)
      const s2NoEv = await postJson(
        `${baseUrl}/api/milestones/${m0.id}/approve`,
        { signerRole: 'DIRECTOR', rail: 'FIELD_CASH' },
        authHeaders
      );
      assert.equal(s2NoEv.status, 409);

      // Upload valid tiny PNG evidence
      const pngBytes = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64'
      );
      const fd = new FormData();
      fd.append('kind', 'CASH_WITNESS');
      fd.append('rail', 'FIELD_CASH');
      fd.append('witnessOtpCode', '123456');
      fd.append('note', 'ภาพหลักฐานทดสอบ');
      fd.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test-evidence.png');
      const evRes = await fetch(`${baseUrl}/api/milestones/${m0.id}/evidence`, {
        method: 'POST',
        headers: authHeaders,
        body: fd,
      });
      assert.equal(evRes.status, 201);
      const evJson = await evRes.json();
      const diskUrl = evJson.evidence?.fileUrl || '';
      if (diskUrl.startsWith('/uploads/evidence/')) {
        const diskPath = path.join(ROOT_DIR, 'public', diskUrl);
        if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
      }

      // Now 2nd signature succeeds and releases exact satang
      const s2 = await postJson(
        `${baseUrl}/api/milestones/${m0.id}/approve`,
        { signerRole: 'DIRECTOR', rail: 'FIELD_CASH' },
        authHeaders
      );
      assert.equal(s2.status, 201);
      assert.equal(s2.data.releasedNow, true);
      assert.equal(s2.data.milestone.status, 'RELEASED');
      assert.equal(s2.data.escrow.releasedSatang, m0.amountSatang);
    });

    if (fs.existsSync(RAMINTRA_V11_FIXTURE)) {
      await check('POST /api/boq/import + GET + PREVIEW supports BF-1 v1.1 (Div 12 Mgmt + byOwner + Pro-rata 7 milestones)', async () => {
        const rawV11 = fs.readFileSync(RAMINTRA_V11_FIXTURE, 'utf8');
        const imp = await postJson(`${baseUrl}/api/boq/import`, { rawJson: rawV11 });
        assert.equal(imp.status, 201);
        assert.equal(imp.data.lineCount, 73);
        assert.equal(imp.data.document.directCostSatang, 586273402);
        assert.equal(imp.data.document.netTotalWithVatSatang, 702590045);

        const detRes = await fetch(`${baseUrl}/api/boq/${imp.data.document.id}`);
        assert.equal(detRes.status, 200);
        const det = await detRes.json();
        assert.equal(det.byDivision.length, 12);
        assert.equal(det.byDivision[3].nameTh, 'งานกระเบื้องและวัสดุตกแต่งผิว');
        assert.equal(det.byDivision[11].benchmarkSatang, 77540000);
        assert.equal(det.document.ownerScopeItems.length, 3);
        assert.equal(det.defaultEscrowPlan.managementAllocatedSatang, 77540000);
        const sumV11 = det.defaultEscrowPlan.milestones.reduce((acc, m) => acc + m.amountSatang, 0);
        assert.equal(sumV11, 586273402);
      });
    }

    await check('Live prisma/dev.db remained untouched during tests', async () => {
      const liveHashAfter = sha256IfExists(LIVE_DB);
      assert.equal(liveHashAfter, liveHashBefore, 'Live prisma/dev.db was mutated!');
    });

    if (serverStderr.trim()) {
      console.log('[SERVER STDERR]', serverStderr.trim().slice(0, 600));
    }
    console.log(`\n[SUMMARY] ${passed} integration checks passed on isolated DB.`);
  } finally {
    await stopServer(serverProc);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[test-boq-integration] FAILED:', err.message);
  process.exit(1);
});
