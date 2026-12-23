import fs from 'fs';
import path from 'path';
import { prisma } from '../src/lib/prisma';
import { upsertBoqDocumentFromJson } from '../src/lib/boq/persist';

const DEFAULT_PATH =
  'C:\\Users\\CHANG-PCSONSAI\\OpenBot\\Shared\\boq-bridge\\ramintra-030564-priced.bf1.json';

async function main() {
  const inputPath = path.resolve(process.argv[2] || DEFAULT_PATH);
  if (!fs.existsSync(inputPath)) {
    throw new Error(`BF-1 priced JSON not found: ${inputPath}`);
  }

  const rawText = fs.readFileSync(inputPath, 'utf8');
  const res = await upsertBoqDocumentFromJson(rawText);

  if (!res.ok) {
    console.error('Validation failed:', JSON.stringify(res.error, null, 2));
    process.exit(1);
  }

  const d = res.document;
  console.log('[OK] Upserted BoqDocument');
  console.log(`  id:            ${d.id}`);
  console.log(`  projectCode:   ${d.projectCode}`);
  console.log(`  lines:         ${res.lineCount}`);
  console.log(`  materialTotal: ${(d.materialTotalSatang / 100).toFixed(2)} THB`);
  console.log(`  laborTotal:    ${(d.laborTotalSatang / 100).toFixed(2)} THB`);
  console.log(`  directCost:    ${(d.directCostSatang / 100).toFixed(2)} THB`);
  console.log(`  netWithVat:    ${(d.netTotalWithVatSatang / 100).toFixed(2)} THB`);
  console.log(`  sourceSha256:  ${res.sourceSha256}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
