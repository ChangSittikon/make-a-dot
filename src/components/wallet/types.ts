export type RailKey = 'hybrid' | 'transfer' | 'cash' | 'crypto' | 'coin';

export interface RailDemoSpec {
  id: RailKey;
  code: string;
  label: string;
  plainTitle: string;
  plainCap: string;
  headline: string;
  capLabel: string;
  mechanism: string;
  accountingTag: string;
  settlementTime: string;
  depositRatioPct: number;
}

export interface WalletTransaction {
  id: string;
  amountThb: number;
  type: string;
  status: string;
  referenceId: string | null;
  createdAt: string;
}

export interface WalletGroupRoom {
  id: string;
  modelName: string;
  productName: string;
  factoryName: string;
  status: string;
  purchaseOrderNo?: string | null;
  members: number;
  targetMembers: number;
  depositPerMemberThb: number;
  escrowLockedThb: number;
  lotCost: number;
}

export const RAIL_SPECS: RailDemoSpec[] = [
  {
    id: 'hybrid',
    code: '01',
    label: 'ผสม 4 ช่องทาง',
    plainTitle: 'จ่ายผสมตามความเหมาะสม',
    plainCap: 'แยกค่าก่อสร้างจริงกับส่วนค่าดำเนินการ ปล่อยเมื่อตรวจผ่าน 2 ใน 3 ฝ่าย',
    headline: 'Multi-Rail 2-of-3 Smart Escrow',
    capLabel: 'แยก Layer 1 โอน/เครดิตวัสดุ + Layer 2 โอน/USDT/Coin ตามเพดาน',
    mechanism: 'จับคู่ใบ PO วัสดุ (เงินโอน/เครดิต 15-30 วัน) ร่วมกับการปลดกำไรสุทธิหลังครบ 2/3 กุญแจ',
    accountingTag: 'TFRS 15 Agent + Escrow Liability',
    settlementTime: 'T+0 หลังตรวจรับ 2/3',
    depositRatioPct: 100,
  },
  {
    id: 'transfer',
    code: '02',
    label: 'เงินโอน',
    plainTitle: 'โอนผ่านบัญชีพักกลาง',
    plainCap: 'ไม่จำกัดยอด เหมาะกับงานก่อสร้างหรือสั่งซื้อรายใหญ่',
    headline: 'Bank Escrow Transfer',
    capLabel: 'ไม่มีเพดาน (เหมาะสำหรับดีล BOQ >= 100,000 บ.)',
    mechanism: 'จ่ายตรงบัญชีซัพพลายเออร์ตามงวดงาน ตัดโอกาสผู้รับเหมาหมุนเงินผิดประเภท',
    accountingTag: 'Escrow Liability + WHT 50 ทวิ',
    settlementTime: '15 นาที - 1 วันทำการ',
    depositRatioPct: 100,
  },
  {
    id: 'cash',
    code: '03',
    label: 'เงินสดมีพยาน',
    plainTitle: 'เงินสดพร้อมพยานพื้นที่',
    plainCap: 'ไม่เกิน 20,000 บ./งาน หรือ 50,000 บ./งวด พร้อมรูปถ่ายและรหัสยืนยัน',
    headline: 'Field-Verified Cash + Fee Deposit',
    capLabel: 'เพดาน <= 20,000 บ./Bounty หรือ <= 50,000 บ./งวดโครงการ',
    mechanism: 'ช่าง/Director ล็อกเงินค้ำค่าธรรมเนียมล่วงหน้า 15%-20% ในระบบ ก่อนส่งมอบเงินสดพร้อมรูปถ่ายและ OTP 2 ฝ่าย',
    accountingTag: 'e-Cash Voucher + Fee Deposit Offset',
    settlementTime: 'ทันทีที่จุดส่งมอบงาน',
    depositRatioPct: 20,
  },
  {
    id: 'crypto',
    code: '04',
    label: 'USDT',
    plainTitle: 'เหรียญ USDT (โหมดสาธิต)',
    plainCap: 'ไม่เกิน 3,000 USDT/งาน กันเงินสำรองค่าแลก 2%',
    headline: 'Non-Custodial 2-of-3 USDT (Testnet Sim)',
    capLabel: 'เพดาน <= 3,000 USDT/งาน หรือ <= 15,000 USDT/โครงการ + FX Buffer 2%',
    mechanism: 'โอนตรงจาก Safe 2-of-3 Multi-Sig ระหว่างกระเป๋าผู้ลงทุนและผู้รับงาน แพลตฟอร์มไม่ถือครอง Private Key เงินต้น และกัน FX Buffer 2%',
    accountingTag: 'Non-Custodial Hash + SEC Exchange Conversion',
    settlementTime: 'On-chain ~30 วินาที (โหมดสาธิต)',
    depositRatioPct: 102,
  },
  {
    id: 'coin',
    code: '05',
    label: 'Dot Coin',
    plainTitle: 'แต้ม Dot Coin',
    plainCap: 'ใช้กับส่วนค่าดำเนินการได้ไม่เกิน 20% ห้ามใช้จ่ายค่าแรงหรือภาษี',
    headline: 'Closed-Loop Cross-Industry Credit',
    capLabel: 'จำกัดใช้จ่ายเฉพาะ Layer 2 ไม่เกิน <= 20% ของมูลค่าดีล (ห้ามใช้กับแรงงาน/ภาษี)',
    mechanism: 'สมุดบัญชีแต้มปิดสำหรับแลกเปลี่ยนเครื่องมือ คำปรึกษา และส่วนลดค่าธรรมเนียมข้าม 12+1 อุตสาหกรรม',
    accountingTag: 'Closed-Loop Deferred Credit (Non-Legal Tender)',
    settlementTime: 'อัปเดตสมุดบัญชีทันที',
    depositRatioPct: 20,
  },
];
