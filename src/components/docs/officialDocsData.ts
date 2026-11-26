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
    updated: '2026-11-26',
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
          heading: '2. โซลูชัน: บันไดคู่ Make a Dot + BigBossEcosystem',
          body: 'Make a Dot ทำหน้าที่เป็นโครงสร้างพื้นฐานเชื่อมปัญหา งาน เครื่องมือ และคลังพักมูลค่า 2/3 ส่วน BigBossEcosystem เป็นโรงงานนวัตกรรมส่วนตัวให้ผู้ใช้และ Director สร้าง AI เลขาและปลั๊กอินกลับมาเสียบในระบบ',
          points: [
            'หน้าหลัก (น้องดอท): ถาม-ตอบแบบมีชีวิต สร้างการ์ดโจทย์ปัญหาพร้อมแชร์ออกโซเชียล',
            'บอร์ด 2 เส้นทาง: เริ่มจากงานแก้ปัญหาด่วน (Bounty) และอัปเกรดเป็นโครงการร่วมทุน (Project)',
            'เชื่อมดอท 12+1 อุตสาหกรรม: เครื่องมือช่วยงานจริง + ประตูหน้าบ้าน Digitron AI และแบรนด์เสียงจาก Suno',
          ],
        },
        {
          heading: '3. หลักฐานของจริงที่พัฒนาแล้ว (Verified Traction)',
          body: 'ระบบไม่ใช่เพียงเอกสารแนวคิด แต่มีซอฟต์แวร์จริงรันทดสอบแล้วในเครื่องพัฒนา',
          points: [
            'Make a Dot Core: มีฐานข้อมูลครบ 8 เสาหลัก และบันทึกเควสต์ทดสอบจริง 43 รายการ มูลค่ารวม 12.51 ล้านบาท',
            'OmniBuild 5D Pro: ปลั๊กอินจริงบน SketchUp 2026 สำหรับสายงานนำร่อง 01 ก่อสร้างและอสังหาฯ',
            'BigBossEcosystem & Digitron AI: โรงงานแอป 9 โมดูล และเครื่องยนต์วิเคราะห์ชีวิตแบบสากลพร้อมเชื่อมต่อ',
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
          heading: '2. Solution: The Mutual Ladder (Make a Dot + BigBossEcosystem)',
          body: 'Make a Dot delivers conversational problem intake, Dual-Track Bounty-to-Project execution, 12+1 industry tool hubs, and 2/3 multi-key vault protection—paired with BigBossEcosystem as a personal AI and plugin factory.',
          points: [
            'Home (Nong Dot): Living conversational intake generating shareable problem cards.',
            'Dual-Track Board: Seamless conversion from fixed-fee bounties to rev-share ventures.',
            'Organic Acquisition: Digitron AI (Track 13) + DOTMV/Suno brand audio funnel users into real problem-solving.',
          ],
        },
        {
          heading: '3. Verified Working Proofs',
          body: 'Core assets are actively built and verified across working codebases.',
          points: [
            'Make a Dot Core: 8-pillar Prisma schema live with 43 recorded quests totaling THB 12.51M.',
            'OmniBuild 5D Pro: Working SketchUp 2026 BIM/BOQ suite serving as Industry 01 Flagship Director proof.',
            'BigBossEcosystem & Digitron AI: 9-module app factory and universal combinatorial life-audit engine.',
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
    updated: '2026-11-26',
    sections: {
      th: [
        {
          heading: '1. ทำไม Keyman ระดับแนวหน้าจึงได้ประโยชน์สูงสุด',
          body: 'Director ไม่ใช่พนักงานรับจ้าง แต่เป็นพาร์ทเนอร์เจ้าของมาตรฐานประจำอุตสาหกรรมใน Make a Dot ที่ได้ทั้งเครดิต แพลตฟอร์มแจกเครื่องมือให้ฐานผู้ติดตาม และรายได้ต่อเนื่อง',
          points: [
            'เปิดรับ 12 อุตสาหกรรมหลัก + สายพิเศษ 13 (วางแผนจังหวะชีวิต/โหราศาสตร์)',
            'รับรองคุณภาพผู้เชี่ยวชาญ (Endorsement) และร่วมตัดสินข้อพิพาทอย่างเป็นธรรม',
          ],
        },
        {
          heading: '2. โครงสร้างผลตอบแทน 3 ท่อรายได้ของ Director',
          body: 'ครอบคลุมทั้งกิจกรรมรายวัน โครงการใหญ่ และรายได้จากองค์ความรู้/เครื่องมือ',
          points: [
            'ท่อที่ 1 (Industry Pool): รับ 20% ของค่าธรรมเนียมแพลตฟอร์มจากทุกงาน Bounty รายวันในสายงานของตน',
            'ท่อที่ 2 (Project Governance): รับค่ากำกับงวดงาน (5% ของกำไรโครงการส่วนระบบ) + ค่าลูกขุนตัดสินข้อพิพาท',
            'ท่อที่ 3 (Tool & IP Share): นำเครื่องมือ สูตร หรือปลั๊กอินมาลงในแท็บเชื่อมดอท รับส่วนแบ่งหลัก 70% และคงสิทธิ์ IP 100%',
          ],
        },
        {
          heading: '3. กรณีศึกษาต้นแบบ: สาย 01 ก่อสร้างและอสังหาฯ (OmniBuild 5D Pro)',
          body: 'แสดงให้เห็นการทำงานจริงของ Director ที่พัฒนาเครื่องมือ 2D/3D/5D BIM + BOQ เชื่อมเข้าสู่ระบบงวดงานและผู้ค้ำประกันของ Make a Dot',
          points: [
            'ผู้ใช้ได้ความแม่นยำด้านงบ BOQ ส่วนผู้สนับสนุนทุนมั่นใจขึ้นเมื่อเห็นหลักฐานตรวจรับจริงทุกงวด',
          ],
        },
      ],
      en: [
        {
          heading: '1. Why Leading Industry Keymen Join as Directors',
          body: 'Directors act as domain partners owning industry standards, curating practical tools for their audience, and earning recurring ecosystem income across 12+1 verticals.',
          points: [
            'Co-branded industry leadership with endorsement authority and arbitration governance.',
          ],
        },
        {
          heading: '2. Three-Stream Director Compensation',
          body: 'Aligns daily activity, venture governance, and tool/IP creation.',
          points: [
            'Stream 1 (Activity Pool): 20% of platform fees collected from everyday bounties in the vertical.',
            'Stream 2 (Project Governance): Governance & arbitration fees plus co-investment rights.',
            'Stream 3 (Tool & Plugin IP): 70% revenue share on Director-contributed tools while retaining full IP ownership.',
          ],
        },
        {
          heading: '3. Flagship Reference: Industry 01 (OmniBuild 5D Pro)',
          body: 'Demonstrates how a Director plugs a real domain tool (2D/3D/5D BIM + BOQ) directly into Make a Dot milestones and vault governance.',
          points: [
            'Serves as the live template for onboarding Directors across the remaining 11+1 verticals.',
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
    updated: '2026-11-26',
    sections: {
      th: [
        {
          heading: '1. กฎเหล็กการเงิน 2 ชั้น (Layer 1 vs Layer 2)',
          body: 'ป้องกันปัญหาเบิกเงินปนกันระหว่างต้นทุนจริงกับกำไร ซึ่งเป็นต้นเหตุหลักของการทิ้งงานในโลกความจริง',
          points: [
            'ชั้นที่ 1 (Direct Cost Isolation): กันเงินต้นทุน BOQ วัสดุ ค่าแรง และงบควบคุมงานหน้างานแยกจ่ายตรงคู่ค้าก่อนเสมอ',
            'ชั้นที่ 2 (Pure Net Profit): นำเฉพาะกำไรสุทธิแท้จริงมาจัดสรรตามสัดส่วนความเสี่ยงและแรงงาน (รวมครบ 100%)',
          ],
        },
        {
          heading: '2. กลไกปรับสัดส่วนอัตโนมัติ (Dynamic Reallocation)',
          body: 'สัดส่วนระหว่างผู้สนับสนุนทุน ผู้ค้ำประกัน และซัพพลายเออร์เครดิตปรับสมดุลอัตโนมัติตามเงื่อนไขความเสี่ยงจริงของดีล (เช่น 18/10/12 เมื่อมีครบทั้งเครดิตโรงงานและผู้ค้ำประกัน)',
          points: [
            'ผู้สนับสนุนทุนได้รับคืนเงินต้นหมุนเวียนเป็นลำดับแรกก่อนแบ่งกำไรสุทธิ',
            'ระบบ Make a Dot + UBS ล็อกขั้นต่ำ 15% (10% ไหลเข้ากองทุนสวัสดิการถ้วนหน้า UBS อัตโนมัติ)',
          ],
        },
        {
          heading: '3. Multi-Rail Settlement (4 ช่องทางมูลค่า)',
          body: 'รองรับทั้งเงินโอนธนาคาร เงินสดมีพยานพื้นที่ Stablecoin (USDT) และแต้ม Dot Coin ข้ามสายงานภายใต้กฎอนุมัติ 2/3 เดียวกัน',
          points: [
            'เชื่อมโยงกับตัวจำลองสดในหน้า /pitch เพื่อปรับสมมติฐานตัวเลขได้ทันทีระหว่างการเจรจา',
          ],
        },
      ],
      en: [
        {
          heading: '1. Strict Two-Layer Financial Separation',
          body: 'Eliminates commingling between operational cost and net profit.',
          points: [
            'Layer 1: Direct BOQ materials, labor, and dedicated site supervision are paid strictly against verified invoices.',
            'Layer 2: Only true net profit is distributed across stakeholders summing to exactly 100%.',
          ],
        },
        {
          heading: '2. Dynamic Risk Reallocation & UBS Floor',
          body: 'Shares dynamically rebalance across Investor, Guarantor, and Credit Supplier based on active risk coverage.',
          points: [
            'Investor principal is returned first upon milestone clearance.',
            'System + UBS slice is floor-locked at 15% (minimum 10% dedicated to Universal Welfare UBS).',
          ],
        },
        {
          heading: '3. Four Value Rails',
          body: 'Supports Bank Escrow, Field-Verified Cash, USDT Smart Vault, and Cross-Industry Dot Coin under identical 2/3 multi-key rules.',
          points: [
            'Interactive numbers can be stress-tested live inside the /pitch simulator.',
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
    updated: '2026-11-26',
    sections: {
      th: [
        {
          heading: '1. การแยกบทบาทเทคโนโลยีออกจากสถาบันรับฝากเงิน',
          body: 'Make a Dot ทำหน้าที่เป็นโครงสร้างพื้นฐานสัญญา เงื่อนไขตรวจรับงาน และสมุดบันทึกตรวจสอบย้อนหลัง โดยการถือครองเงินจริงในระยะผลิตต้องผ่านพันธมิตรผู้ให้บริการชำระเงินหรือบัญชีพักเงินที่ได้รับอนุญาตตามกฎหมาย',
          points: [
            'ระบบ 2/3 Multi-Key บันทึกหลักฐานการอนุมัติครบทุกฝ่าย ลดข้อพิพาททางแพ่ง',
          ],
        },
        {
          heading: '2. ขอบเขตเครื่องมือสายการเงิน (เช่น Elastic Bot)',
          body: 'เครื่องมือวิเคราะห์หรือกลยุทธ์เทรดต้องแยกสถานะเป็น "ซอฟต์แวร์เครื่องมือและการศึกษา" ชัดเจน ห้ามรวมเข้ากับการรับฝากเงินเทรดหรือการันตีผลตอบแทน',
          points: [
            'ลดความเสี่ยงด้านกฎหมายหลักทรัพย์และคุ้มครองชื่อเสียงของ Director และผู้สนับสนุนทุน',
          ],
        },
        {
          heading: '3. มาตรฐาน PDPA และความปลอดภัย API / Plugin',
          body: 'บังคับใช้สิทธิ์ RBAC เข้มงวด (ห้ามผู้ใช้เปลี่ยนยศตัวเองเป็น Admin/Director), ป้องกันการรั่วไหลของ API Key และกักกันปลั๊กอินภายนอกใน Sandbox',
          points: [
            'AI ส่วนตัวและ MCP ไม่มีสิทธิ์โอนเงินอัตโนมัติโดยปราศจากการยืนยันจากมนุษย์',
          ],
        },
      ],
      en: [
        {
          heading: '1. Custody & Payment Partner Separation',
          body: 'Make a Dot provides contract workflow, milestone verification, and immutable audit ledgers while production fiat custody operates through licensed payment/escrow partners.',
          points: [
            '2/3 multi-key approvals maintain clear legal evidence for every disbursement.',
          ],
        },
        {
          heading: '2. Financial Tool Isolation (e.g., Elastic Bot)',
          body: 'Trading strategy tools are strictly isolated as educational/analytics software—never pooled fund management or guaranteed-return solicitation.',
          points: [
            'Protects regulatory standing for investors and Industry Directors.',
          ],
        },
        {
          heading: '3. PDPA & Open Plugin Security Guardrails',
          body: 'Enforces strict server-side RBAC, zero secret exposure in APIs, path containment, and sandboxed plugin execution.',
          points: [
            'External AI/MCP connectors cannot trigger financial settlement without explicit human sign-off.',
          ],
        },
      ],
    },
  },
];
