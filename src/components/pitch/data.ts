import {
  DetailSheetItem,
  ProofItem,
  SimState,
  ThreeStreamMetrics,
  ValueRailId,
  ValueRailMeta,
} from './types';

export const DEFAULT_SIM_STATE: SimState = {
  monthlyBounties: 120,
  avgBountyThb: 8500,
  projectContractThb: 10000000,
  boqPct: 80,
  supervisionPct: 3,
  toolSubscribers: 250,
  toolPriceThb: 390,
  supplierCredit: true,
  hasGuarantor: true,
  valueRail: 'hybrid',
};

export const VALUE_RAILS: Record<ValueRailId, ValueRailMeta> = {
  hybrid: {
    id: 'hybrid',
    label: 'ผสมผสาน',
    badge: 'Multi-Rail 4 ช่องทาง',
    title: 'คลังพักมูลค่า 4 ช่องทาง (Multi-Rail 2/3 Smart Vault)',
    rule: 'แยก Layer 1 เงินโอน/เครดิตวัสดุจ่ายตรงซัพพลายเออร์ และเลือกจ่าย Layer 2 ผ่านเงินโอน เงินสดมี Fee Deposit หรือ USDT/Dot Coin ตามเพดาน',
    cap: 'Layer 1 โอนตรง/เครดิตไม่จำกัด + Layer 2 ปรับตามช่องทาง',
    proofReq: '3-Way Matching (PO + ใบรับของ + ภาพหน้างาน) + กุญแจ 2/3',
  },
  transfer: {
    id: 'transfer',
    label: 'เงินโอน',
    badge: 'Bank Escrow Transfer',
    title: 'บัญชีพักเงินกลางตามงวดงาน (Licensed Bank Escrow)',
    rule: 'ตัดจ่ายตรงคู่ค้าและซัพพลายเออร์ตามใบส่งมอบ ป้องกันการนำเงินโครงการไปหมุนผิดวัตถุประสงค์',
    cap: 'ไม่จำกัดวงเงิน (เหมาะกับ BOQ >= 100,000 บ.)',
    proofReq: 'สลิป + ใบส่งของ + หัก ณ ที่จ่าย 50 ทวิอัตโนมัติ',
  },
  cash: {
    id: 'cash',
    label: 'เงินสด + Deposit',
    badge: 'Field-Verified Cash + Fee Deposit',
    title: 'ส่งมอบเงินสดพร้อมพยานพื้นที่และ Fee Deposit 15%-20%',
    rule: 'ผู้รับงาน/Director ล็อกเงินค้ำค่าธรรมเนียมล่วงหน้าในระบบ แล้วส่งมอบเงินสดต่อหน้าพยานพร้อมภาพถ่ายและ OTP 2 ฝ่าย',
    cap: 'เพดาน <= 20,000 บ./Bounty หรือ <= 50,000 บ./งวดโครงการ',
    proofReq: 'Fee Deposit 15%-20% + e-Cash Voucher + OTP 2 ฝ่าย',
  },
  crypto: {
    id: 'crypto',
    label: 'USDT',
    badge: 'Non-Custodial 2-of-3 Smart Vault',
    title: 'Safe 2-of-3 USDT Multi-Sig + FX Buffer 2%',
    rule: 'แพลตฟอร์มไม่ถือครอง Private Key เงินต้น (Non-Custodial) ปลดจ่ายอัตโนมัติเมื่อครบ 2/3 ลายเซ็น และกัน FX Buffer 2%',
    cap: 'เพดาน <= 3,000 USDT/งาน หรือ <= 15,000 USDT/โครงการ',
    proofReq: '2-of-3 On-chain Signature + แปลงค่าธรรมเนียมผ่าน SEC Exchange',
  },
  coin: {
    id: 'coin',
    label: 'Dot Coin',
    badge: 'Closed-Loop Cross-Industry Credit',
    title: 'สมุดบัญชีแต้มปิดข้าม 12+1 อุตสาหกรรม (ไม่ใช่เงินชำระหนี้ตาม กม.)',
    rule: 'แลกเปลี่ยนเครื่องมือ คำปรึกษา และส่วนลดค่าบริการข้ามสายงาน ห้ามใช้จ่ายแทนค่าแรงขั้นต่ำหรือภาษี',
    cap: 'จำกัดใช้จ่ายเฉพาะ Layer 2 ไม่เกิน <= 20% ของมูลค่าดีล',
    proofReq: 'Closed-Loop Deferred Credit Ledger',
  },
};

export const HERO_SLIDE_LABELS = [
  'แผนผังทั้งเครือ',
  'เศรษฐกิจ 3 ท่อ',
  'คลังพัก 2/3',
  'หลักฐานของจริง',
  'เข็มทิศอนาคต',
];

export const PROOF_ITEMS: ProofItem[] = [
  {
    id: 'proof-makeadot',
    code: 'CORE 00',
    name: 'Make a Dot Core Platform (Sandbox Seed)',
    industryTag: '12+1 อุตสาหกรรม • Next.js + Prisma • เป้า 90 วัน: 10-15 ดีลจริง',
    stage: 'SANDBOX SEED',
    metric: '43 เควสต์จำลอง / 12.51 ลบ.',
    summary: 'ระบบน้องดอท, บอร์ด 2 เส้นทาง, ฐานข้อมูล 8 เสาหลัก และจำลอง 43 เควสต์เตรียมพร้อม Closed Beta',
    detailId: 'node-makeadot',
  },
  {
    id: 'proof-omnibuild',
    code: 'DIR 01',
    name: 'OmniBuild 5D Pro + บ้านพร้อม BF-1 v1.0',
    industryTag: '01 ก่อสร้างฯ • SketchUp 2026 • กรณีศึกษารามอินทรา 422.9 ตร.ม.',
    stage: 'FLAGSHIP',
    metric: '62/75 รายการ · ฿6.61 ลบ.',
    summary: 'ผ่าน regression 183/183 (0 drift) ส่งปริมาณไร้ราคาให้บ้านพร้อมคำนวณต้นทุนตรง 5,087,334.02 บ. (รวม Factor F/VAT 6,614,042.96 บ.) ต่อเข้าหน้า /boq จริง',
    detailId: 'node-omnibuild',
  },
  {
    id: 'proof-bigboss',
    code: 'FACTORY',
    name: 'BigBossEcosystem',
    industryTag: 'โรงงานนวัตกรรมส่วนตัว • App Factory',
    stage: 'SYMBIOTIC',
    metric: '9 โมดูล + Sandbox Engine',
    summary: 'โรงงานสร้าง AI เลขาส่วนตัว เว็บแอป และปลั๊กอินให้ผู้ใช้ Make a Dot แล้วส่งกลับมาเสียบในแท็บเชื่อมดอท',
    detailId: 'node-bigboss',
  },
  {
    id: 'proof-digitron',
    code: 'DIR 13',
    name: 'Digitron AI + DOTMV & Suno Audio',
    industryTag: 'สายพิเศษ 13 จังหวะชีวิต + สื่อสร้างแบรนด์',
    stage: 'MAGNET',
    metric: 'Traffic Magnet + Brand Sound',
    summary: 'ประตูหน้าบ้านดึงผู้ใช้ด้วยเครื่องยนต์วิเคราะห์ชีวิตแบบสากล แล้วส่งต่อเข้าแก้จุดเปราะบางใน Make a Dot',
    detailId: 'node-magnet',
  },
];

export const DETAIL_SHEETS: Record<string, DetailSheetItem> = {
  'node-makeadot': {
    id: 'node-makeadot',
    tag: 'CORE INFRASTRUCTURE',
    title: 'Make a Dot — โครงสร้างพื้นฐาน 1 แม่เหล็ก + 1 หัวหอก',
    summary:
      'แยกตัวเลขจำลองพัฒนา (Sandbox Seed 43 งาน / 12.51 ลบ.) ออกจากเป้า 90-Day Closed Beta (10-15 ดีลปิดจริง 1.5-3.0 ลบ.) และใช้ทุน 2 ขั้น: ทุนรัฐ DEPA/NIA (100% Founder) -> Pre-Seed Smart Money (Dilution <= 10%)',
    metrics: [
      { label: 'Sandbox Seed (ข้อมูลจำลอง)', value: '43 งาน / 12.51 ลบ.' },
      { label: 'เป้า Closed Beta 90 วัน', value: '10-15 ดีล / 1.5-3.0 ลบ.', accent: true },
    ],
    bullets: [
      'หน้าหลัก: น้องดอทถาม-ตอบแบบมีชีวิต สร้างการ์ดโจทย์ปัญหาพร้อมแชร์ออกโซเชียลได้ทันที',
      'บอร์ด 2 เส้นทาง: รองรับทั้งงานแก้ปัญหาเร่งด่วนรับค่าจ้าง และโครงการแบ่งกำไรระยะยาว',
      'เชื่อมดอท 12+1 หมวด: คลังเครื่องมือช่วยทำมาหากินและช่วยฉุกเฉิน เปิดรับปลั๊กอินจาก Director',
    ],
    docSlug: 'pitch-deck',
    docLabel: 'เปิด Executive Pitch Deck ฉบับเต็ม',
  },
  'node-bigboss': {
    id: 'node-bigboss',
    tag: 'MUTUAL LADDER ENGINE',
    title: 'BigBossEcosystem — โรงงานนวัตกรรมส่วนตัว',
    summary:
      'ทำหน้าที่เป็นบันไดคู่กับ Make a Dot ช่วยให้ผู้ใช้และ Director ประกอบ AI เลขา เว็บ หรือปลั๊กอินของตนเองโดยไม่ต้องเขียนโค้ดเริ่มจากศูนย์',
    metrics: [
      { label: 'โมดูลตั้งต้น', value: '9 โมดูล' },
      { label: 'การเชื่อมต่อ', value: 'Sandbox + MCP', accent: true },
    ],
    bullets: [
      'เชื่อมกันผ่าน Sandbox Iframe และ Blueprint JSON แบบแยกสิทธิ์ปลอดภัย',
      'ผู้ใช้ใน Make a Dot สั่งสร้างเครื่องมือเฉพาะตัว แล้วนำกลับมาสร้างรายได้ในแท็บเชื่อมดอทได้',
      'ข้อมูลปัญหาจริงจาก Make a Dot ป้อนกลับไปพัฒนาเทมเพลตของ BigBoss ให้ฉลาดขึ้นต่อเนื่อง',
    ],
    docSlug: 'whitepaper',
    docLabel: 'อ่านสถาปัตยกรรมใน System Whitepaper',
  },
  'node-omnibuild': {
    id: 'node-omnibuild',
    tag: 'INDUSTRY 01 FLAGSHIP',
    title: 'OmniBuild 5D Pro + บ้านพร้อม BF-1 -> Make a Dot /boq',
    summary:
      'ต่อครบ 3 แอปบนฟอร์มกลาง BF-1 v1.0 (75 รายการ: 65 มาตรฐาน + 10 X-*). กรณีศึกษารามอินทรา 422.9 ตร.ม. (กทม. พ.ย. 2569) ส่งออก 62 รายการตรงกันทุกสตางค์ (อ้างอิงเบื้องต้น รอผู้รับรองราคาจังหวัด สนค. 40%)',
    metrics: [
      { label: 'ต้นทุนตรง / รวม Factor F + VAT', value: '5.09 / 6.61 ลบ.', accent: true },
      { label: 'ผลทดสอบ OmniBuild v39.9', value: '183/183 (0 drift)' },
    ],
    bullets: [
      'OmniBuild 5D Pro นับปริมาณไร้ราคา (bf1-takeoff/v1.0) ส่งให้บ้านพร้อมคิดราคาจากสมุดราคาเดียว (Single Source of Truth)',
      'นำเข้า priced.bf1.json เข้า Make a Dot หน้า /boq เทียบใบเสนอราคาช่าง 12 หมวด (แพง/ถูก/ขาดหมวด) จบใน 3 นาที',
      'แปลงหมวด BF-1 เป็น 7 งวดงานบนคลังพักมูลค่า 4 ช่องทางกุญแจ 2 ใน 3 (Director คงสิทธิ์ IP 100% ส่วนแบ่ง 70/30)',
    ],
    docSlug: 'director-charter',
    docLabel: 'เปิดข้อตกลง Director Partnership Charter',
  },
  'node-director': {
    id: 'node-director',
    tag: 'TIER 4 KEYMAN MODEL',
    title: 'ระบบผลตอบแทน Director บนฐาน Net Platform Fee',
    summary:
      'คำนวณส่วนแบ่งจาก Net Platform Fee เสมอ (บริษัทคง Net >= 50%) และแยก Governance 5% เป็น 3% Director + 2% คณะลูกขุนอิสระ 3 คน',
    metrics: [
      { label: 'ท่อ 1 งานรายวัน / ท่อ 2 กำกับ', value: '20% Net Fee / 3%+2%' },
      { label: 'ท่อ 3 เครื่องมือ/IP', value: '70% Net / 100% IP', accent: true },
    ],
    bullets: [
      'ท่อ 1 (Industry Activity Pool): รับ 20% ของ Net Platform Fee จากทุกงาน Bounty ในสายงานตัวเอง',
      'ท่อ 2 (Separated Governance 5%): 3% ค่ากำกับงวดงานให้ Director + 2% เข้ากองกลางคณะลูกขุนอิสระ 3 คน',
      'ท่อ 3 (Tool & Plugin Share): นำเครื่องมือ/AI มาลงในแท็บเชื่อมดอท รับส่วนแบ่งหลัก 70% หลังหักค่า Gateway/Token โดยคง IP 100%',
    ],
    docSlug: 'director-charter',
    docLabel: 'อ่านรายละเอียด Director Charter',
  },
  'node-vault': {
    id: 'node-vault',
    tag: 'TRUST & UBS PROTOCOL',
    title: 'คลังพักมูลค่า 4 ช่องทาง & กองทุนสวัสดิการถ้วนหน้า UBS',
    summary:
      'แยกต้นทุนจริง Layer 1 (BOQ + งบคุมงาน 1.5%-2.0%) ออกจากกำไร Layer 2 ล็อกกุญแจ 2 ใน 3 พร้อมกัน UBS 10% และคง Company Net >= 50%',
    metrics: [
      { label: 'กุญแจอนุมัติร่วม', value: '2 ใน 3 ฝ่าย', accent: true },
      { label: 'ธรรมาภิบาล + UBS', value: '3% + 2% / UBS 10%' },
    ],
    bullets: [
      '4 ช่องทางมูลค่าครบชุด: Bank Escrow, เงินสด + Fee Deposit (<=20k/50k), Non-Custodial USDT + 2% FX Buffer (<=3k/15k), Dot Coin (<=20% Layer 2)',
      'บันทึกบัญชีตามมาตรฐาน TFRS 15 Agent Recognition, Escrow Liability, e-Cash Voucher, 3-Way Matching และ VAT/50 ทวิ',
      'PDPA Explicit Consent + Data Masking และจำกัดสิทธิ์ AI เป็น Scoped MCP Read & Draft Only เท่านั้น',
    ],
    docSlug: 'compliance',
    docLabel: 'เปิดกรอบกฎหมายและ Compliance Brief',
  },
  'node-magnet': {
    id: 'node-magnet',
    tag: 'ACQUISITION & BRAND',
    title: 'Digitron AI + DOTMV & Suno — ประตูหน้าบ้านดึงผู้ใช้',
    summary:
      'ลดต้นทุนการหาผู้ใช้ใหม่ด้วยเครื่องมือที่คนอยากลองใช้ฟรี (วิเคราะห์จังหวะชีวิต + เพลงประจำแบรนด์) แล้วเชื่อมเข้าสู่การแก้ปัญหาจริง',
    metrics: [
      { label: 'บทบาท Digitron AI', value: 'สายพิเศษ 13', accent: true },
      { label: 'กลไกเชื่อม', value: 'ปุ่มแก้จุดเปราะบาง' },
    ],
    bullets: [
      'เมื่อผู้ใช้ตรวจจุดเปราะบางใน Digitron AI สามารถกดส่งบริบทเข้าหาน้องดอทเพื่อหาผู้เชี่ยวชาญจริงได้ทันที',
      'เพลงที่แต่งด้วย Suno และระบบ DOTMV สร้างอัตลักษณ์เสียงและการจดจำแบรนด์โดยไม่ต้องยิงโฆษณาหนัก',
      'Elastic Bot แยกวางเป็นห้องทดลองกลยุทธ์/การศึกษาสายการเงิน ชัดเจนไม่ปนกับการรับฝากเงิน',
    ],
    docSlug: 'financial',
    docLabel: 'ดูโครงสร้างรายได้ใน Financial Model',
  },
  'node-openapp': {
    id: 'node-openapp',
    tag: 'OPEN APP & MCP',
    title: 'สถาปัตยกรรมปลั๊กอินเปิด 3 ระดับ (Open App / MCP)',
    summary:
      'ขยายความสามารถของแอปแบบทวีคูณโดยเปิดให้ Director และผู้ใช้ต่อ AI ส่วนตัวหรือเครื่องมือภายนอกเข้ามาได้อย่างปลอดภัย',
    metrics: [
      { label: 'ระดับ Sandbox', value: 'Iframe แยกสิทธิ์' },
      { label: 'ระดับ AI / MCP', value: 'Scoped Key', accent: true },
    ],
    bullets: [
      'ระดับ A (Widget Embed): ฝังเครื่องมือใน Sandbox Iframe ห้ามแตะ Wallet หรือข้อมูลส่วนตัวตรงๆ',
      'ระดับ B (Personal AI / MCP): ต่อผ่าน Scoped Permission อ่านโจทย์ได้แต่ห้ามปลดล็อกเงินเอง',
      'ระดับ C (Certified Plugin): ผ่านตรวจรับรองเพื่อผูกคิดค่าบริการอัตโนมัติเข้าแท็บกระเป๋าเงิน',
    ],
    docSlug: 'whitepaper',
    docLabel: 'อ่านสเปก Open Plugin ใน Whitepaper',
  },
};

export function fmtCompactThb(num: number): string {
  const val = Number(num) || 0;
  if (val === 0) return '0 บ.';
  const abs = Math.abs(val);
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(2)} ลบ.`;
  if (abs >= 100_000) return `${(val / 100_000).toFixed(2)} แสน`;
  return `${Math.round(val).toLocaleString('th-TH')} บ.`;
}

export function computeThreeStreamMetrics(s: SimState): ThreeStreamMetrics {
  // Stream 1: Everyday Bounties (10% gross service fee -> ~18% gateway/network cost -> Net Platform Fee)
  const bountyGmvMonthly = s.monthlyBounties * s.avgBountyThb;
  const bountyPlatformFeeMonthly = bountyGmvMonthly * 0.1;
  const bountyNetFeeMonthly = bountyPlatformFeeMonthly * 0.82;
  const directorBountyShareMonthly = bountyNetFeeMonthly * 0.2;
  const bountyCompanyNetMonthly = bountyNetFeeMonthly * 0.6; // Preserves >= 50% Company Net margin floor

  // Stream 2: Venture Project Deal Sheet (Layer 1 Direct Cost vs Layer 2 Pure Net Profit)
  const projectContract = s.projectContractThb;
  const projectBoqCost = projectContract * (s.boqPct / 100);
  const projectSupervisionCost = projectContract * (s.supervisionPct / 100);
  const projectTotalCost = projectBoqCost + projectSupervisionCost;
  const projectNetProfit = Math.max(0, projectContract - projectTotalCost);
  const projectNetProfitPct = Math.max(0, 100 - s.boqPct - s.supervisionPct);

  const operatorSharePct = 35;
  const systemUbsSharePct = 25; // 10% UBS + 10% Platform/Core + 3% Director + 2% Independent 3-Person Jury Pool
  let investorSharePct = 18;
  let guarantorSharePct = 10;
  let supplierSharePct = 12;

  if (s.supplierCredit && !s.hasGuarantor) {
    investorSharePct = 28;
    guarantorSharePct = 0;
    supplierSharePct = 12;
  } else if (!s.supplierCredit && s.hasGuarantor) {
    investorSharePct = 26;
    guarantorSharePct = 14;
    supplierSharePct = 0;
  } else if (!s.supplierCredit && !s.hasGuarantor) {
    investorSharePct = 40;
    guarantorSharePct = 0;
    supplierSharePct = 0;
  }

  const investorCashNeeded = projectBoqCost * (s.supplierCredit ? 0.2 : 0.4);
  const investorProjectProfit = projectNetProfit * (investorSharePct / 100);
  const directorProjectGovFee = projectNetProfit * 0.03; // 3% Industry Director oversight
  const juryPoolFee = projectNetProfit * 0.02; // 2% Independent 3-Person Jury Pool
  const directorProjectFee = directorProjectGovFee;
  const ubsProjectFund = projectNetProfit * 0.1; // 10% UBS Welfare floor
  const investorRoiPct = investorCashNeeded > 0 ? (investorProjectProfit / investorCashNeeded) * 100 : 0;

  // Stream 3: Tools & Plugins in Connect Dots (Net after ~10% gateway + AI token direct cost -> 70/30)
  const toolGrossMonthly = s.toolSubscribers * s.toolPriceThb;
  const toolNetMonthly = toolGrossMonthly * 0.9;
  const directorToolShareMonthly = toolNetMonthly * 0.7;
  const platformToolShareMonthly = toolNetMonthly * 0.3;

  // Monthlyized combined totals (assuming 1 project cycle = 4 months for monthly run-rate comparison)
  const directorTotalMonthly =
    directorBountyShareMonthly + directorProjectFee / 4 + directorToolShareMonthly;
  const ubsTotalMonthly =
    bountyNetFeeMonthly * 0.2 + ubsProjectFund / 4 + platformToolShareMonthly * 0.33;
  const ecosystemVolumeMonthly = bountyGmvMonthly + projectContract / 4 + toolGrossMonthly;

  return {
    bountyGmvMonthly,
    bountyPlatformFeeMonthly,
    bountyNetFeeMonthly,
    directorBountyShareMonthly,
    bountyCompanyNetMonthly,
    projectContract,
    projectBoqCost,
    projectSupervisionCost,
    projectTotalCost,
    projectNetProfit,
    projectNetProfitPct,
    investorCashNeeded,
    operatorSharePct,
    investorSharePct,
    guarantorSharePct,
    supplierSharePct,
    systemUbsSharePct,
    directorProjectFee,
    directorProjectGovFee,
    juryPoolFee,
    investorProjectProfit,
    ubsProjectFund,
    toolGrossMonthly,
    directorToolShareMonthly,
    platformToolShareMonthly,
    directorTotalMonthly,
    investorRoiPct,
    ubsTotalMonthly,
    ecosystemVolumeMonthly,
  };
}
