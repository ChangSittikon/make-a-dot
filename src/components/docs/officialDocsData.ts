export type OfficialDocSlug =
  | 'pitch-deck'
  | 'whitepaper'
  | 'director-charter'
  | 'financial'
  | 'compliance';

export type DocLang = 'th' | 'en';

export interface OfficialDocSection {
  heading: string;
  body: string;
  points: string[];
}

export interface OfficialDoc {
  slug: OfficialDocSlug;
  code: string;
  audience: { th: string; en: string };
  title: { th: string; en: string };
  subtitle: { th: string; en: string };
  updated: string;
  sections: {
    th: OfficialDocSection[];
    en: OfficialDocSection[];
  };
}

export const OFFICIAL_DOCS: OfficialDoc[] = [
  {
    slug: 'pitch-deck',
    code: 'DOC 01',
    audience: { th: 'ผู้สนับสนุนทุน / DEPA / NIA / VC', en: 'Investors / Grants / VC' },
    title: { th: 'Executive Pitch Deck — ภาพรวมนวัตกรรม Make a Dot', en: 'Executive Pitch Deck — Make a Dot Innovation' },
    subtitle: {
      th: 'โครงสร้างพื้นฐานเศรษฐกิจ 3 ท่อ และบันไดคู่ Make a Dot <-> BigBossEcosystem',
      en: 'Three-Stream Human Economy & Mutual Ladder: Make a Dot <-> BigBossEcosystem',
    },
    updated: '2026-12-24',
    sections: {
      th: [
        {
          heading: '1. ปัญหาของระบบเศรษฐกิจเดิม',
          body: 'แพลตฟอร์มเดิมแยกส่วนระหว่างคนมีปัญหา คนมีทักษะ และแหล่งทุน ทำให้คนตัวเล็กเข้าถึงโอกาสยาก ผู้ว่าจ้างกลัวการทิ้งงาน และผู้เชี่ยวชาญขาดเครื่องมือทำรายได้ต่อเนื่อง',
          points: [
            'งานรายวันกับโครงการร่วมทุนถูกแยกออกจากกัน ทำให้ปัญหาเล็กๆ ไม่มีเส้นทางเติบโตเป็นธุรกิจ',
            'ความไม่เชื่อใจด้านการเงินและการคุมงบ (โดยเฉพาะสายก่อสร้าง) สร้างความเสียหายสูง',
          ],
        },
        {
          heading: '2. โซลูชัน: กลยุทธ์ 1 แม่เหล็ก + 1 หัวหอก (Magnet + Spearhead)',
          body: 'Make a Dot ทำหน้าที่เป็นโครงสร้างพื้นฐานเชื่อมปัญหา งาน เครื่องมือ และคลังพักมูลค่า 4 ช่องทาง (กุญแจ 2 ใน 3) โดยใช้กลยุทธ์โฟกัส 1 แม่เหล็กนำคน + 1 หัวหอกทำเงินจริง',
          points: [
            '1 Magnet (Digitron AI สาย 13 + DOTMV): แม่เหล็กดึงคนทั่วไปจากโลกจริงเข้าสู่การ์ดปัญหาของน้องดอทด้วยต้นทุนดึงลูกค้า (CAC) ต่ำ',
            '1 Spearhead (สาย 01 ก่อสร้าง + OmniBuild 5D Pro): หัวหอกหลักบนฐาน BOQ จริง แยกต้นทุนชั้น 1 ออกจากกำไรชั้น 2 เพื่อป้องกันการทิ้งงาน',
            'บันไดคู่ BigBossEcosystem: ให้ Director และสมาชิกสร้างปลั๊กอิน AI กลับมาเสียบในแท็บเชื่อมดอทโดยคงสิทธิ์ IP 100%',
          ],
        },
        {
          heading: '3. หลักฐานการทำงานจริง, KPI 90 วัน และโครงสร้างทุน 2 ขั้น',
          body: 'แยกตัวเลขทดสอบในสภาพแวดล้อมจำลอง (Sandbox Seed) ออกจากเป้าหมายจริง 90 วันและแผนระดมทุน 2 ขั้นอย่างโปร่งใส',
          points: [
            'Sandbox Seed Data (ระบบจำลองพัฒนา): บอร์ดจริง + 8 เสาหลัก + 43 เควสต์จำลองมูลค่าหน้าตาราง 12.51 ล้านบาท + คลังโค้ดหลัก 4 ระบบสำรองขึ้น GitHub ครบแล้ว',
            'กรณีศึกษาจริงสาย 01 (BF-1 v1.0 · รามอินทรา 422.9 ตร.ม. กทม. พ.ย. 2569): เชื่อม OmniBuild 5D Pro (v39.9, regression 183/183, 0 drift) -> บ้านพร้อม (สมุดราคา 75 รายการ) -> หน้า /boq บน Make a Dot 62 รายการ ตรงกันทุกสตางค์ (ต้นทุนตรง 5,087,334.02 บ., รวม Factor F ว481 + VAT 7% = 6,614,042.96 บ., เฉลี่ย 15,639.73 บ./ตร.ม.; สถานะอ้างอิงเบื้องต้นรอผู้รับรอง ราคาจังหวัดจริง สนค. 40%)',
            '90-Day Closed Beta KPIs: >= 300 Leads คุณภาพ, >= 30 ใบ BOQ จริง, 10-15 ดีลปิดจริง (1.5-3.0 ลบ. GMV) และ Retention >= 25-30%',
            'Capital Stack 2 ขั้น: ขั้น 1 ทุนรัฐ DEPA/NIA 0.5-1.5 ลบ. (Founder ถือหุ้น 100%) -> ขั้น 2 Pre-Seed Smart Money (Dilution <= 10%; ใช้ทุน Product/Security 45%, Construction Spearhead 30%, Magnet 15%, Compliance 10%)',
          ],
        },
      ],
      en: [
        {
          heading: '1. Structural Failure of Legacy Platforms',
          body: 'Legacy gig and venture systems fragment everyday problem-solving, trusted financing, and professional tools—excluding small contributors while failing to eliminate counterparty abandonment risk.',
          points: [
            'Micro-tasks and long-term ventures sit in separate silos with no upgrade path.',
            'Lack of verifiable milestone cost separation drives high failure rates in industries like construction.',
          ],
        },
        {
          heading: '2. Solution: 1 Magnet + 1 Spearhead Focus Strategy',
          body: 'Make a Dot pairs conversational problem intake and a 4-rail 2-of-3 multi-key vault with focused distribution: one broad organic acquisition magnet and one high-ticket spearhead.',
          points: [
            '1 Magnet (Digitron AI Track 13 + DOTMV): Low-CAC consumer funnel converting real-life questions into Nong Dot problem cards.',
            '1 Spearhead (Industry 01 Construction / OmniBuild 5D Pro): Separates Layer 1 direct BOQ materials/labor from Layer 2 net profit.',
            'BigBossEcosystem Mutual Ladder: Enables Directors to contribute vertical AI/BIM plugins while retaining 100% IP.',
          ],
        },
        {
          heading: '3. Sandbox Proofs, 90-Day KPIs & 2-Stage Capital Stack',
          body: 'Explicitly distinguishes development Sandbox Seed fixtures from Closed Beta commercial KPIs and non-dilutive-first capitalization.',
          points: [
            'Sandbox Seed Data: Live 8-pillar schema with 43 simulated quests (THB 12.51M mock face value) + 4 core repositories backed up on GitHub.',
            'Industry 01 Working Bridge (BF-1 v1.0 · Ramintra 422.9 sqm, Bangkok Nov 2026): OmniBuild 5D Pro (v39.9, 183/183 regression, 0 drift) -> BanPrompt (75-item pricebook) -> Make a Dot /boq (62 items matching to the satang: THB 5,087,334.02 direct cost, THB 6,614,042.96 incl. Factor F W481 + 7% VAT, THB 15,639.73/sqm; preliminary_unverified, 40% TPSO province match).',
            '90-Day Closed Beta KPIs: >= 300 qualified leads, >= 30 real BOQs, 10-15 settled real deals (THB 1.5-3.0M GMV), >= 25-30% retention.',
            '2-Stage Capital Stack: Stage 1 DEPA/NIA non-dilutive grant THB 0.5-1.5M (100% founder equity) -> Stage 2 Pre-Seed Smart Money (<= 10% dilution; 45% Product/Security, 30% Spearhead, 15% Magnet, 10% Compliance).',
          ],
        },
      ],
    },
  },
  {
    slug: 'whitepaper',
    code: 'DOC 02',
    audience: { th: 'นักลงทุนเชิงลึก / พาร์ทเนอร์เทคโนโลยี', en: 'Technical Partners & Deep-Dive Investors' },
    title: { th: 'System Whitepaper — สถาปัตยกรรมระบบและ Open MCP', en: 'System Whitepaper — Architecture & Open MCP' },
    subtitle: {
      th: '5-Tier RBAC, 2-Tier Competency Core, Open Plugin 3 ระดับ และ Mystery Dots',
      en: '5-Tier RBAC, 2-Tier Competency Core, 3-Level Open Plugin/MCP & Mystery Dots',
    },
    updated: '2026-11-26',
    sections: {
      th: [
        {
          heading: '1. โครงสร้าง 5 ระดับและ Dual-Track Protocol',
          body: 'กำหนดบทบาทชัดตั้งแต่ Tier 1 (ผู้ใช้ทั่วไป/ผู้ร่วมสมทบ), Tier 2 (ผู้เชี่ยวชาญ/Co-founder), Tier 3 (ผู้ค้ำประกัน/QA), Tier 4 (Director ประจำอุตสาหกรรม/ลูกขุน) และ Tier 5 (ผู้ดูแลระบบ)',
          points: [
            'ทุกคนตั้งแต่ Tier 1–5 เสนออัปเกรดปัญหา (Bounty) เป็นโครงการ (Project) ได้เมื่อเจ้าของโจทย์อนุมัติ',
            'ผสาน 2-Tier Competency Core (8 ทักษะสากลมนุษย์ + 12+1 อุตสาหกรรมเฉพาะทาง)',
          ],
        },
        {
          heading: '2. กรอบ Open App / Personal AI / MCP 3 ระดับ',
          body: 'ออกแบบเพื่อให้ระบบเติบโตแบบทวีคูณเมื่อ Director และผู้ใช้ต่อเครื่องมือหรือ AI ส่วนตัวเข้ามา โดยไม่ลดความปลอดภัยของเงินและข้อมูล',
          points: [
            'ระดับ A — Sandbox Iframe Embed: ฝังเครื่องมือจาก BigBoss หรือภายนอกแบบแยกสิทธิ์ ห้ามเข้าถึง Wallet โดยตรง',
            'ระดับ B — Scoped MCP Connector: ให้ AI ส่วนตัวอ่านโจทย์/ช่วยร่างแผนได้ แต่ห้ามกดปลดล็อกเงินเอง',
            'ระดับ C — Certified Core Plugin: ปลั๊กอินที่ผ่าน QA สามารถผูกการคิดค่าบริการและแบ่งรายได้อัตโนมัติ',
          ],
        },
        {
          heading: '3. Mystery Dots & Eternity Handover Protocol',
          body: 'กันพื้นที่สถาปัตยกรรม (05_unseen_adaptation_core และ Mystery Dots 01–04) ไว้ในเอกสารสากล Plain-Text เพื่อรองรับ AI ยุคถัดไปโดยไม่ผูกขาดเทคโนโลยีใดเทคโนโลยีหนึ่ง',
          points: [
            'Mystery Dot 01–04: AI Symbiosis, Absolute Synergy, Serendipity Equation และ Oracle of Success',
          ],
        },
      ],
      en: [
        {
          heading: '1. Five-Tier Governance & Dual-Track Execution',
          body: 'Separates Tier 1 Users, Tier 2 Professionals, Tier 3 Guarantors/QA, Tier 4 Industry Directors/Arbitrators, and Tier 5 Platform Admins across both Bounty and Venture tracks.',
          points: [
            'Any Tier 1–5 participant can propose upgrading a Bounty into a Milestone-backed Project.',
            'Backed by the 2-Tier Competency Core (8 Universal Human Modules + 12+1 Vertical Industries).',
          ],
        },
        {
          heading: '2. Three-Level Open Plugin & MCP Framework',
          body: 'Enables exponential capability growth without compromising custody or user privacy.',
          points: [
            'Level A (Sandboxed Iframe): Isolated UI tools with explicit postMessage contracts and zero direct Wallet access.',
            'Level B (Scoped MCP): Personal AI agents receive read/draft scopes while financial release always requires human 2/3 keys.',
            'Level C (Certified Plugin): Audited vertical suites (starting with OmniBuild 5D Pro) integrated with automated billing.',
          ],
        },
        {
          heading: '3. Mystery Dots & Agnostic Longevity',
          body: 'Future breakthroughs (Synergy Engine, Serendipity Equation, Oracle of Success) are documented as format-agnostic conceptual capsules ready for next-generation AI.',
          points: [
            'All core blueprints remain open Plain-Text Markdown, SQL, and JSON.',
          ],
        },
      ],
    },
  },
  {
    slug: 'director-charter',
    code: 'DOC 03',
    audience: { th: 'Keyman / ผู้เชี่ยวชาญ 12+1 สายงาน', en: 'Industry Keymen & Tier 4 Directors' },
    title: { th: 'Director Partnership Charter — ข้อตกลงผู้อำนวยการสายงาน', en: 'Director Partnership Charter (Tier 4)' },
    subtitle: {
      th: 'บทบาท ผลตอบแทน 3 ท่อรายได้ และการคุ้มครองสิทธิ์ IP ของผู้เชี่ยวชาญ',
      en: 'Role, Three-Stream Director Compensation & Creator IP Protection',
    },
    updated: '2026-12-24',
    sections: {
      th: [
        {
          heading: '1. ทำไม Keyman ระดับแนวหน้าจึงได้ประโยชน์สูงสุด',
          body: 'Director ไม่ใช่พนักงานรับจ้าง แต่เป็นพาร์ทเนอร์เจ้าของมาตรฐานประจำอุตสาหกรรมใน Make a Dot ที่ได้ทั้งเครดิต แพลตฟอร์มแจกเครื่องมือให้ฐานผู้ติดตาม และรายได้ต่อเนื่อง',
          points: [
            'เปิดรับ 12 อุตสาหกรรมหลัก + สายพิเศษ 13 (วางแผนจังหวะชีวิต/โหราศาสตร์) โดยเริ่มนำร่องจากสาย 01 ก่อสร้างเป็นหัวหอกแรก',
            'รับรองคุณภาพผู้เชี่ยวชาญ (Endorsement) และแยกบทบาทผู้ตัดสินข้อพิพาทอย่างโปร่งใส',
          ],
        },
        {
          heading: '2. โครงสร้างผลตอบแทน 3 ท่อรายได้บนฐาน Net Platform Fee',
          body: 'ทุกส่วนแบ่งคำนวณบนฐาน Net Platform Fee (หลังหักค่า Payment Gateway และต้นทุนธุรกรรมจริง โดยบริษัทคงรายได้สุทธิขั้นต่ำ >= 50%)',
          points: [
            'ท่อที่ 1 (Industry Pool): รับ 20% ของ Net Platform Fee จากทุกงาน Bounty รายวันในสายงานของตน',
            'ท่อที่ 2 (Project Governance 5% แยกชัดเจน): แบ่งเป็น 3% ค่ากำกับงวดงานให้ Industry Director + 2% เข้ากองกลางคณะลูกขุนอิสระ 3 คน (Independent Arbitration Jury Pool) เพื่อกันผลประโยชน์ทับซ้อน',
            'ท่อที่ 3 (Tool & IP Share): นำเครื่องมือ สูตร หรือปลั๊กอินมาลงในแท็บเชื่อมดอท รับส่วนแบ่งหลัก 70% ของรายได้สุทธิ (หลังหักค่า Gateway/Token) และคงสิทธิ์ IP 100%',
          ],
        },
        {
          heading: '3. กรณีศึกษาต้นแบบ: สาย 01 ก่อสร้างและอสังหาฯ (OmniBuild 5D Pro + BF-1 /boq)',
          body: 'แสดงให้เห็นการทำงานจริงของ Director ที่พัฒนาเครื่องมือ 2D/3D/5D BIM + BOQ เชื่อมต่อฟอร์มกลาง BF-1 v1.0 (75 รายการ) เข้าสู่หน้า /boq และระบบ 7 งวดงานบน Make a Dot',
          points: [
            'กรณีศึกษารามอินทรา 422.9 ตร.ม. (62 รายการ, กทม. พ.ย. 2569): OmniBuild ส่งปริมาณไร้ราคา -> บ้านพร้อมคิดต้นทุนตรง 5,087,334.02 บ. (รวม Factor F/VAT 6,614,042.96 บ.) -> เจ้าของบ้านเทียบใบเสนอราคาช่าง 12 หมวดจบใน 3 นาทีบน /boq',
            'สถานะปัจจุบันเป็นอ้างอิงเบื้องต้นรอ CM/ผู้รับรองราคาประมาณการ (27 รายการ) และราคาจังหวัด สนค. จริงอยู่ที่ 40% (<50%)',
          ],
        },
      ],
      en: [
        {
          heading: '1. Why Leading Industry Keymen Join as Directors',
          body: 'Directors act as domain partners owning industry standards, curating practical tools for their audience, and earning recurring ecosystem income across 12+1 verticals (starting with Industry 01 Construction).',
          points: [
            'Co-branded industry leadership with endorsement authority and separated dispute governance.',
          ],
        },
        {
          heading: '2. Three-Stream Director Compensation (Net Platform Fee Basis)',
          body: 'All splits are computed strictly on Net Platform Fee (net of payment gateway and token direct costs, preserving >= 50% Company Net margin).',
          points: [
            'Stream 1 (Activity Pool): 20% of Net Platform Fee collected from everyday bounties in the vertical.',
            'Stream 2 (Separated 5% Governance): 3% Industry Director oversight fee + 2% Independent 3-Person Arbitration Jury Pool to avoid self-dealing.',
            'Stream 3 (Tool & Plugin IP): 70% net revenue share on Director-contributed tools after gateway/AI token costs while retaining 100% IP.',
          ],
        },
        {
          heading: '3. Flagship Reference: Industry 01 (OmniBuild 5D Pro + BF-1 /boq)',
          body: 'Demonstrates how a Director plugs a real 2D/3D/5D BIM + BOQ tool into the shared BF-1 v1.0 form (75 items), Make a Dot /boq quote checker, and 7-milestone escrow plan.',
          points: [
            'Ramintra 422.9 sqm benchmark (62 items, Bangkok Nov 2026): quantity-only takeoff -> BanPrompt direct cost THB 5,087,334.02 (THB 6,614,042.96 incl. Factor F/VAT) -> 3-minute homeowner quote check across 12 divisions.',
            'Marked preliminary_unverified (27 estimate rows pending CM sign-off; 40% TPSO province match).',
          ],
        },
      ],
    },
  },
  {
    slug: 'financial',
    code: 'DOC 04',
    audience: { th: 'ผู้สนับสนุนทุน + Director', en: 'Investors & Directors' },
    title: { th: 'Economic & 3-Stream Deal Model — โครงสร้างการเงิน', en: 'Economic & 3-Stream Deal Model' },
    subtitle: {
      th: 'การแยกต้นทุนชั้น 1 / กำไรชั้น 2, Multi-Rail Vault และกองทุนสวัสดิการ UBS',
      en: 'Layer 1 Cost Isolation, Layer 2 Profit Sharing, Multi-Rail Vault & UBS Floor',
    },
    updated: '2026-12-24',
    sections: {
      th: [
        {
          heading: '1. กฎเหล็กการเงิน 2 ชั้น (Layer 1 vs Layer 2) & Net Fee Floor',
          body: 'ป้องกันปัญหาเบิกเงินปนกันระหว่างต้นทุนจริงกับกำไร พร้อมกำหนดขอบเขต Net Platform Fee ให้บริษัทมีส่วนต่างทำกำไรที่ยั่งยืน',
          points: [
            'ชั้นที่ 1 (Direct Cost Isolation): กันเงินต้นทุน BOQ วัสดุ ค่าแรง และงบควบคุมงานหน้างานจ่ายตรงคู่ค้าเสมอ (เก็บเฉพาะค่าตรวจสอบระบบ 1.5%-2.0%)',
            'ชั้นที่ 2 (Net Platform Fee): คิดค่าธรรมเนียมแพลตฟอร์มบนกำไรสุทธิหลังคืนเงินต้น 100% โดยล็อก Company Net >= 50% ของ Net Fee และล็อกกองทุน UBS ขั้นต่ำ 10%',
          ],
        },
        {
          heading: '2. กลไกปรับสัดส่วนและธรรมาภิบาล 3%+2%',
          body: 'สัดส่วนผู้ลงทุน ผู้ค้ำประกัน และซัพพลายเออร์เครดิตปรับสมดุลอัตโนมัติ (เช่น 18/10/12) พร้อมแยกค่ากำกับ Director 3% ออกจากกองกลางลูกขุนอิสระ 2%',
          points: [
            'ผู้สนับสนุนทุนได้รับคืนเงินต้นหมุนเวียนเป็นลำดับแรกก่อนแบ่งกำไรสุทธิชั้นที่ 2',
            'งบ Governance 5% แบ่งชัดเจน: 3% ให้ Industry Director และ 2% ให้คณะลูกขุนอิสระ 3 คนที่ไม่ได้มีส่วนได้เสียในดีล',
          ],
        },
        {
          heading: '3. กฎ Multi-Rail 4 ช่องทางมูลค่าและเพดานความเสี่ยง (CFO Guardrails)',
          body: 'เปิดใช้ครบ 4 ช่องทาง + โหมดผสมผสานใน /wallet ภายใต้เพดานควบคุมความเสี่ยงและหลักฐานบัญชีที่ตรวจสอบได้',
          points: [
            '1) Bank Escrow: ไม่จำกัดวงเงินสำหรับดีล BOQ >= 100,000 บ. 2) Field Cash + Fee Deposit: เพดาน <= 20,000 บ./Bounty หรือ <= 50,000 บ./งวด โดยผู้รับงานวางมัดจำค่าธรรมเนียมล่วงหน้า 15%-20%',
            '3) Non-Custodial 2-of-3 USDT Smart Vault: เพดาน <= 3,000 USDT/งาน หรือ <= 15,000 USDT/โครงการ + กัน FX Buffer 2% โดยแพลตฟอร์มไม่ถือ Private Key เงินต้น 4) Dot Coin: แต้มปิดใช้ได้เฉพาะ Layer 2 <= 20%',
            'ตัวอย่างผังงวดเงินจริง (รามอินทรา BF-1 62 รายการ บน /boq): แปลงหมวด 01-12 เป็น 7 งวด Layer 1 รวม 5,087,334.02 บ. อนุรักษ์ครบทุกสตางค์ · ส่วนต่าง Factor F/VAT 1,526,708.94 บ. (รวม 6,614,042.96 บ.) · กัน FX Buffer 2% (โหมด USDT) = 132,280.86 บ. (โหมดสาธิตระหว่างรอ KYC/Legal)',
          ],
        },
      ],
      en: [
        {
          heading: '1. Two-Layer Isolation & Net Platform Fee Floor',
          body: 'Eliminates commingling between hard construction costs and profit while enforcing unit-economics sustainability.',
          points: [
            'Layer 1: Direct BOQ materials, labor, and supervision pay straight to verified suppliers/crews (capped 1.5%-2.0% verification fee).',
            'Layer 2: Platform profit sharing runs on Net Platform Fee, enforcing >= 50% Company Net margin floor and 10% UBS Welfare floor after 100% principal return.',
          ],
        },
        {
          heading: '2. Dynamic Risk Reallocation & 3%+2% Governance',
          body: 'Risk shares rebalance dynamically across Investor, Guarantor, and Credit Supplier (e.g., 18/10/12), while separating oversight from dispute arbitration.',
          points: [
            'Investor principal returns first upon milestone verification.',
            '5% Governance splits into 3% Industry Director oversight + 2% Independent 3-Person Arbitration Jury Pool.',
          ],
        },
        {
          heading: '3. Four Value Rails & Strict Risk Caps',
          body: 'All 4 Value Rails plus Hybrid mode remain active with strict transactional caps.',
          points: [
            'Bank Escrow (uncapped for BOQ deals); Field-Verified Cash + 15%-20% Fee Deposit (<= THB 20k/bounty, <= THB 50k/project milestone).',
            'Non-Custodial 2-of-3 USDT Smart Vault + 2% FX Buffer (<= 3k USDT/task, <= 15k USDT/project); Closed-Loop Dot Coin (Layer 2 <= 20% only).',
            'Worked Example (Ramintra BF-1 62 items on /boq): 7 Layer 1 milestones conserving THB 5,087,334.02 to the satang; Factor F/VAT spread THB 1,526,708.94 (total THB 6,614,042.96); USDT 2% FX buffer THB 132,280.86 (sandbox mode pending KYC/Legal).',
          ],
        },
      ],
    },
  },
  {
    slug: 'compliance',
    code: 'DOC 05',
    audience: { th: 'ผู้สนับสนุนทุน / ฝ่ายกฎหมาย / พาร์ทเนอร์', en: 'Investors, Legal & Compliance' },
    title: { th: 'Compliance, PDPA & Risk Governance Brief', en: 'Compliance, PDPA & Risk Governance Brief' },
    subtitle: {
      th: 'ขอบเขตความปลอดภัยด้านกฎหมายการเงิน ข้อมูลส่วนบุคคล และ Sandbox ปลั๊กอิน',
      en: 'Regulatory Boundaries, PDPA Data Privacy & Open Plugin Security',
    },
    updated: '2026-11-27',
    sections: {
      th: [
        {
          heading: '1. โครงสร้าง Non-Custodial และการรับรองตามกฎหมายไทย',
          body: 'Make a Dot ทำหน้าที่เป็นโครงสร้างพื้นฐานสัญญา เงื่อนไขตรวจรับงาน 3-Way Matching และสมุดบันทึกตรวจสอบย้อนหลังโดยไม่รับฝากเงินลงทุนเป็นรายได้ของบริษัทเอง',
          points: [
            'เงินโอนผ่าน Licensed Bank Escrow / Payment Partner ในระยะผลิต; เงินสดใช้ Fee Deposit ป้องกันการเบี้ยวค่าธรรมเนียมพร้อม e-Cash Voucher และ OTP 2 ฝ่าย',
            'ช่องทาง USDT เป็น Non-Custodial 2-of-3 Smart Vault (แพลตฟอร์มไม่ถือ Private Key เงินต้น) ส่วนค่าธรรมเนียมแพลตฟอร์มรับรู้และแปลงผ่าน Exchange ที่ได้รับใบอนุญาต ก.ล.ต.',
          ],
        },
        {
          heading: '2. มาตรฐานบัญชีและภาษี (TFRS 15, VAT, 50 ทวิ & Dot Coin)',
          body: 'รับรู้รายได้ตามหลักตัวแทน (Agent Recognition - เฉพาะค่าธรรมเนียม) แยกบัญชี Escrow Liability ของลูกค้าออกต่างหากอย่างสมบูรณ์',
          points: [
            'ระบบออกใบกำกับภาษี (VAT) เฉพาะค่าบริการแพลตฟอร์มและหักภาษี ณ ที่จ่าย (WHT 50 ทวิ) อัตโนมัติเมื่องวดงานผ่าน 3-Way Matching (PO + ใบรับของ + ภาพหน้างาน)',
            'Dot Coin เป็น Closed-Loop Credit สำหรับส่วนลดและบริการภายในระบบนิเวศเท่านั้น ไม่ใช่สินทรัพย์ที่ชำระหนี้ได้ตามกฎหมาย',
            'เครื่องมือวิเคราะห์การเงิน (เช่น Elastic Bot) ถูกกักกันเป็นซอฟต์แวร์เพื่อการศึกษาเท่านั้น ห้ามใช้รับฝากเงินเทรดหรือการันตีผลตอบแทน',
          ],
        },
        {
          heading: '3. มาตรฐาน PDPA, RBAC และ Scoped MCP Read & Draft Only',
          body: 'บังคับใช้สิทธิ์ RBAC ระดับเซิร์ฟเวอร์ (เช่น ล็อก /workspace ด้วย checkWorkspaceAccess), ขอ Explicit Consent ตาม PDPA พร้อม Data Masking ข้อมูลส่วนบุคคล และกักกันปลั๊กอินใน Sandbox',
          points: [
            'AI และตัวเชื่อมต่อ MCP ทำงานภายใต้สิทธิ์ Scoped MCP Read & Draft Only ไม่มีสิทธิ์โอนเงินจริงหรือแก้ตัวเลขสมุดบัญชีโดยไม่มีกุญแจอนุมัติจากมนุษย์',
          ],
        },
      ],
      en: [
        {
          heading: '1. Non-Custodial Architecture & Thai Regulatory Separation',
          body: 'Make a Dot acts as workflow, 3-Way Matching verification, and audit-ledger infrastructure without commingling client principal as corporate funds.',
          points: [
            'Fiat settlement routes via licensed Bank Escrow/Payment partners; Field Cash uses pre-locked Fee Deposit + e-Cash Voucher + dual OTP.',
            'USDT uses Non-Custodial 2-of-3 Multi-Sig Safe (platform never holds principal keys); platform fee conversion routes through SEC-licensed Thai exchanges.',
          ],
        },
        {
          heading: '2. Accounting & Tax Compliance (TFRS 15, VAT, WHT & Dot Coin)',
          body: 'Applies TFRS 15 Agent revenue recognition (fee-only income) strictly separated from client Escrow Liability.',
          points: [
            'Automates VAT on platform fees and WHT (50 ทวิ) upon 3-Way Matching (PO + Delivery Receipt + Site Photo).',
            'Dot Coin operates strictly as Closed-Loop Deferred Credit (Layer 2 <= 20%), never legal tender; Elastic Bot remains strictly isolated as analytics/educational software.',
          ],
        },
        {
          heading: '3. PDPA Consent, Server RBAC & Scoped MCP Read & Draft Only',
          body: 'Enforces server-side RBAC, explicit PDPA consent with field-level Data Masking, zero secret exposure, and sandboxed plugins.',
          points: [
            'External AI and MCP connectors run strictly under Scoped MCP Read & Draft Only and can never finalize payouts without human multi-key sign-off.',
          ],
        },
      ],
    },
  },
];
