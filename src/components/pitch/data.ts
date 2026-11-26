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
    title: 'คลังพักมูลค่าหลายช่องทาง (Multi-Rail Vault)',
    rule: 'ผสานเงินโอน เงินสด คริปโต USDT และแต้ม Coin ในดีลเดียว ภายใต้กฎอนุมัติร่วม 2 ใน 3 กุญแจทุกขั้นตอน',
  },
  transfer: {
    id: 'transfer',
    label: 'เงินโอน',
    badge: 'Escrow Transfer',
    title: 'บัญชีพักเงินกลางตามงวดงาน',
    rule: 'ตัดจ่ายตรงคู่ค้าและซัพพลายเออร์ตามใบส่งมอบ ป้องกันการนำเงินโครงการไปหมุนผิดวัตถุประสงค์',
  },
  cash: {
    id: 'cash',
    label: 'เงินสด',
    badge: 'Field Verified Cash',
    title: 'ส่งมอบเงินสดพร้อมพยานพื้นที่',
    rule: 'ส่งมอบต่อหน้าทีมยืนยันพื้นที่พร้อมหลักฐานภาพถ่ายและใบรับเงินดิจิทัล 2 ฝ่ายตรวจสอบย้อนหลังได้',
  },
  crypto: {
    id: 'crypto',
    label: 'USDT',
    badge: 'Smart Vault USDT',
    title: 'ล็อกมูลค่าดิจิทัล Stablecoin',
    rule: 'โปร่งใส 24 ชั่วโมง ปลดล็อกอัตโนมัติเมื่อครบเงื่อนไขอนุมัติร่วม 2/3 เหมาะสำหรับดีลข้ามประเทศ',
  },
  coin: {
    id: 'coin',
    label: 'Dot Coin',
    badge: 'Cross-Industry Credit',
    title: 'สมุดบัญชีแต้มกลางข้าม 12+1 อุตสาหกรรม',
    rule: 'แลกเปลี่ยนแรงงาน ทรัพยากร และเครื่องมือระหว่างสายงาน หรือแลกกลับเป็นเงินสดตามรอบบัญชี',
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
    name: 'Make a Dot Core Platform',
    industryTag: '12+1 อุตสาหกรรม • Next.js + Prisma',
    stage: 'LIVE DEV',
    metric: '43 เควสต์ / 12.51 ลบ.',
    summary: 'ระบบน้องดอท, บอร์ดดีมานด์จริง, เครื่องมือ 6 แกน + 12 อุตสาหกรรม และระบบตู้เซฟรวมล็อต',
    detailId: 'node-makeadot',
  },
  {
    id: 'proof-omnibuild',
    code: 'DIR 01',
    name: 'OmniBuild 5D Pro (SketchUp 2026)',
    industryTag: '01 ก่อสร้างและอสังหาฯ • Flagship Director',
    stage: 'FLAGSHIP',
    metric: '2D Blueprint -> 3D/4D/5D + BOQ',
    summary: 'ต้นแบบเครื่องมือระดับ Director ที่เชื่อมแบบแปลน PDF, 3D BIM, งบ BOQ และงวดงานจริง',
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
    title: 'Make a Dot — โครงสร้างพื้นฐานเศรษฐกิจชีวิตจริง',
    summary:
      'เปลี่ยนปัญหาเล็กๆ ของคนธรรมดาให้กลายเป็นงานแก้ปัญหาที่ทำเงินได้ทันที (Bounty) หรืออัปเกรดเป็นโครงการร่วมทุน (Project) อย่างปลอดภัย',
    metrics: [
      { label: 'เควสต์จริงในระบบ', value: '43 งาน', accent: true },
      { label: 'มูลค่าเควสต์สะสม', value: '12.51 ลบ.' },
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
    title: 'OmniBuild 5D Pro — ต้นแบบ Director สาย 01 ก่อสร้างฯ',
    summary:
      'พิสูจน์แนวคิด Director ประจำอุตสาหกรรมด้วยของจริงที่ใช้งานบน SketchUp 2026 ได้แล้ว คุมตั้งแต่แบบ 2D/3D ถึง BOQ และงวดเงิน',
    metrics: [
      { label: 'สายงานนำร่อง', value: '01 ก่อสร้างฯ', accent: true },
      { label: 'ส่วนแบ่ง IP เครื่องมือ', value: '70 / 30' },
    ],
    bullets: [
      'ลดปัญหาผู้รับเหมาทิ้งงานและงบบานปลายด้วย BOQ และงวดงานที่ผูกกับคลังพักมูลค่า',
      'เป็นพิมพ์เขียวสาธิตให้ Keyman อีก 11 อุตสาหกรรมเห็นรูปแบบการนำเครื่องมือมาเสียบเข้า Make a Dot',
      'Director คงสิทธิ์ทรัพย์สินทางปัญญา (IP) ของเครื่องมือและรับส่วนแบ่งรายได้ต่อเนื่อง',
    ],
    docSlug: 'director-charter',
    docLabel: 'เปิดข้อตกลง Director Partnership Charter',
  },
  'node-director': {
    id: 'node-director',
    tag: 'TIER 4 KEYMAN MODEL',
    title: 'ระบบผลตอบแทน Director 3 ท่อรายได้',
    summary:
      'ออกแบบมาเพื่อดึง Keyman ตัวจริงที่มีชื่อเสียงและเครดิตทางสังคมใน 12+1 สายงาน เข้ามาร่วมสร้างมาตรฐานและเติบโตไปด้วยกัน',
    metrics: [
      { label: 'ท่อ 1 งานรายวัน', value: '20% ของ Fee' },
      { label: 'ท่อ 3 เครื่องมือ/IP', value: '70% ของรายได้', accent: true },
    ],
    bullets: [
      'ท่อ 1 (Industry Activity Pool): รับส่วนแบ่งค่าธรรมเนียมจากทุกงาน Bounty รายวันในสายงานตัวเอง',
      'ท่อ 2 (Project Governance): ค่ากำกับโครงสร้างงวดงาน ค่าลูกขุนชี้ขาด และสิทธิ์ร่วมลงทุน/ลงแรง',
      'ท่อ 3 (Tool & Plugin Share): นำเครื่องมือ/AI เฉพาะทางมาลงในแท็บเชื่อมดอท รับส่วนแบ่งหลัก 70%',
    ],
    docSlug: 'director-charter',
    docLabel: 'อ่านรายละเอียด Director Charter',
  },
  'node-vault': {
    id: 'node-vault',
    tag: 'TRUST & UBS PROTOCOL',
    title: 'คลังพักมูลค่า 2/3 & กองทุนสวัสดิการถ้วนหน้า UBS',
    summary:
      'แยกต้นทุนจริงชั้นที่ 1 (BOQ + งบคุมงาน) ออกจากกำไรสุทธิชั้นที่ 2 พร้อมล็อกเงินด้วยกุญแจ 3 ฝ่าย และกันสวัสดิการถ้วนหน้าขั้นต่ำ 10%',
    metrics: [
      { label: 'กุญแจอนุมัติร่วม', value: '2 ใน 3 ฝ่าย', accent: true },
      { label: 'เพดานระบบ + UBS', value: 'ล็อกขั้นต่ำ 15%' },
    ],
    bullets: [
      '3 กุญแจ: ผู้ว่าจ้าง/ทุน + ผู้ดำเนินการหลัก + ระบบ/Director ต้องอนุมัติร่วมกัน 2 ใน 3 จึงปล่อยเงินได้',
      'รองรับ 4 ช่องทางมูลค่า (เงินโอน, เงินสดมีพยาน, USDT, แต้ม Coin) หรือผสมผสานในดีลเดียว',
      'จำกัดเพดานกำไรทีมพัฒนา ส่วนเกินไหลเข้ากองทุน UBS ดูแลสมาชิกในระบบนิเวศระยะยาว',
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
  // Stream 1: Everyday Bounties
  const bountyGmvMonthly = s.monthlyBounties * s.avgBountyThb;
  const bountyPlatformFeeMonthly = bountyGmvMonthly * 0.05; // 5% platform fee
  const directorBountyShareMonthly = bountyPlatformFeeMonthly * 0.2; // 20% of fee -> Director

  // Stream 2: Venture Project Deal Sheet (Layer 1 Direct Cost vs Layer 2 Pure Net Profit)
  const projectContract = s.projectContractThb;
  const projectBoqCost = projectContract * (s.boqPct / 100);
  const projectSupervisionCost = projectContract * (s.supervisionPct / 100);
  const projectTotalCost = projectBoqCost + projectSupervisionCost;
  const projectNetProfit = Math.max(0, projectContract - projectTotalCost);
  const projectNetProfitPct = Math.max(0, 100 - s.boqPct - s.supervisionPct);

  const operatorSharePct = 35;
  const systemUbsSharePct = 25; // 10% UBS + 10% Platform/Core + 5% Field/Director Governance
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
  const directorProjectFee = projectNetProfit * 0.05; // 5% Governance/Field Verification slice
  const ubsProjectFund = projectNetProfit * 0.1; // 10% UBS Welfare floor
  const investorRoiPct = investorCashNeeded > 0 ? (investorProjectProfit / investorCashNeeded) * 100 : 0;

  // Stream 3: Tools & Plugins in Connect Dots
  const toolGrossMonthly = s.toolSubscribers * s.toolPriceThb;
  const directorToolShareMonthly = toolGrossMonthly * 0.7;
  const platformToolShareMonthly = toolGrossMonthly * 0.3;

  // Monthlyized combined totals (assuming 1 project cycle = 4 months for monthly run-rate comparison)
  const directorTotalMonthly =
    directorBountyShareMonthly + directorProjectFee / 4 + directorToolShareMonthly;
  const ubsTotalMonthly =
    bountyPlatformFeeMonthly * 0.25 + ubsProjectFund / 4 + platformToolShareMonthly * 0.33;
  const ecosystemVolumeMonthly = bountyGmvMonthly + projectContract / 4 + toolGrossMonthly;

  return {
    bountyGmvMonthly,
    bountyPlatformFeeMonthly,
    directorBountyShareMonthly,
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
