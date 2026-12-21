import { HumanStateContext } from './types';

/** ชีวิตฉันตอนนี้ — คำถาม 3 ข้อที่ถามด้วยภาษาคน ไม่ใช่แบบสำมะโน */
export type LifeIncome = 'SALARY' | 'GIG' | 'OWNER' | 'NONE';
export type LifePressure = 'SHORT' | 'DEBT' | 'UNSTABLE' | 'CHEATED' | 'START';
export type LifeTime = 'LOW' | 'MID' | 'HIGH';

export interface LifeSituation {
  income: LifeIncome;
  pressure: LifePressure;
  time: LifeTime;
}

export interface LifeStep {
  text: string;
  minutes: number;
}

export interface LifePlan {
  headline: string;
  focus: string;
  steps: LifeStep[];
  totalMinutes: number;
  toolId: string;
  avoid: string;
  talkTo: string;
  timeNote: string;
}

export const LIFE_INCOME_OPTIONS: { id: LifeIncome; label: string; hint: string }[] = [
  { id: 'SALARY', label: 'เงินเดือนประจำ', hint: 'พนักงานหรือลูกจ้าง' },
  { id: 'GIG', label: 'รับจ้างรายวัน/ฟรีแลนซ์', hint: 'รายได้ตามงาน' },
  { id: 'OWNER', label: 'ธุรกิจหรือร้านของตัวเอง', hint: 'เจ้าของกิจการ' },
  { id: 'NONE', label: 'ยังไม่มีรายได้ประจำ', hint: 'ระหว่างหางาน' },
];

export const LIFE_PRESSURE_OPTIONS: { id: LifePressure; label: string }[] = [
  { id: 'SHORT', label: 'เงินไม่พอถึงสิ้นเดือน' },
  { id: 'DEBT', label: 'หนี้หรือยอดผ่อนกดอยู่' },
  { id: 'UNSTABLE', label: 'งานหาย รายได้ไม่แน่นอน' },
  { id: 'CHEATED', label: 'เสี่ยงถูกเอาเปรียบหรือโดนโกง' },
  { id: 'START', label: 'อยากเริ่มธุรกิจแต่ไม่รู้เริ่มตรงไหน' },
];

export const LIFE_TIME_OPTIONS: { id: LifeTime; label: string }[] = [
  { id: 'LOW', label: 'ไม่ถึง 2 ชั่วโมง/สัปดาห์' },
  { id: 'MID', label: '2-5 ชั่วโมง/สัปดาห์' },
  { id: 'HIGH', label: 'มากกว่า 5 ชั่วโมง/สัปดาห์' },
];

export const LIFE_INCOME_LABEL: Record<LifeIncome, string> = {
  SALARY: 'พนักงานเงินเดือน',
  GIG: 'คนรับจ้าง/ฟรีแลนซ์',
  OWNER: 'เจ้าของธุรกิจ',
  NONE: 'คนที่ยังไม่มีรายได้ประจำ',
};

export const LIFE_PRESSURE_LABEL: Record<LifePressure, string> = {
  SHORT: 'เงินไม่พอถึงสิ้นเดือน',
  DEBT: 'หนี้หรือยอดผ่อนกดอยู่',
  UNSTABLE: 'งานหาย รายได้ไม่แน่นอน',
  CHEATED: 'เสี่ยงถูกเอาเปรียบหรือโดนโกง',
  START: 'อยากเริ่มธุรกิจแต่ไม่รู้เริ่มตรงไหน',
};

const D1_BY_INCOME: Record<LifeIncome, { d1: string; sub: string }> = {
  SALARY: { d1: 'D1.1', sub: 'D1.1.1' },
  GIG: { d1: 'D1.2', sub: 'D1.2.1' },
  OWNER: { d1: 'D1.3', sub: 'D1.3.1' },
  NONE: { d1: 'D1.4', sub: 'D1.4.1' },
};

/** ใช้ต่อกับคำแนะนำในป๊อปอัปเครื่องมือเดิม ไม่ต้องแก้โครง modal */
export const buildHumanContext = (situation: LifeSituation): HumanStateContext => {
  const mapped = D1_BY_INCOME[situation.income];
  return {
    activeD1: mapped.d1,
    activeSubD1: mapped.sub,
    isStressAlert: situation.time === 'LOW',
  };
};

interface PressureRule {
  focus: string;
  steps: LifeStep[];
  toolId: string;
  avoid: string;
  talkTo: string;
}

const SHORT_RULES: Record<LifeIncome, PressureRule> = {
  SALARY: {
    focus: 'ทำให้เงินถึงวันเงินเดือนออก โดยไม่ก่อหนี้ใหม่',
    steps: [
      { text: 'เขียนรายรับ-รายจ่าย 7 วันล่าสุด ให้เห็นตัวเลขจริง', minutes: 20 },
      { text: 'ตัดรายจ่ายที่เลื่อนได้ 1 อย่าง เช่น ค่าสมาชิกหรือสั่งอาหารนอกบ้าน', minutes: 15 },
      { text: 'บอกเจ้าหนี้ล่วงหน้าก่อนครบกำหนด ขอเลื่อนหรือแบ่งจ่าย', minutes: 30 },
    ],
    toolId: 'RULE-3',
    avoid: 'กู้ใหม่ปิดหนี้เก่า หรือใช้บัตรกดเงินสด',
    talkTo: 'คนในบ้านและเจ้าหนี้ — บอกตัวเลขจริงก่อนพลาดนัด',
  },
  GIG: {
    focus: 'หางานที่จ่ายไว 1 งาน โดยไม่ต้องออกเงินก่อน',
    steps: [
      { text: 'เขียน 5 อย่างที่ทำได้และมีคนเคยจ่ายให้', minutes: 20 },
      { text: 'ทวงงานที่ส่งแล้วแต่ยังไม่ได้เงิน 1 งาน', minutes: 30 },
      { text: 'รับงานเล็กที่จ่ายเมื่อส่ง 1 งานภายใน 7 วัน', minutes: 45 },
    ],
    toolId: 'RULE-2',
    avoid: 'รับงานที่ต้องออกเงินก่อน หรือเชื่อคำมั่นปากเปล่า',
    talkTo: 'ลูกค้าเก่าและเพื่อนร่วมวงงาน — ขอเรตจริง',
  },
  OWNER: {
    focus: 'หยุดเงินรั่วจากร้านก่อนหาลูกค้าใหม่',
    steps: [
      { text: 'คำนวณต้นทุนต่อหน่วยของ 3 สินค้าที่ขายดี', minutes: 30 },
      { text: 'ตัดหรือขึ้นราคาสินค้าที่ขายแล้วขาดทุน', minutes: 20 },
      { text: 'แยกเงินร้านกับเงินส่วนตัวเป็นคนละกระเป๋า', minutes: 15 },
    ],
    toolId: 'D2.02',
    avoid: 'เอาเงินหมุนเวียนไปใช้ส่วนตัว หรือขยายสาขา',
    talkTo: 'คนทำบัญชีและคู่ค้า — ขอดูต้นทุนจริง',
  },
  NONE: {
    focus: 'สร้างรายได้ก้อนแรกใน 7 วัน โดยไม่ลงทุนก่อน',
    steps: [
      { text: 'เขียน 3 อย่างที่ทำได้ทันที (แรงงาน ทักษะ หรือของที่มี)', minutes: 20 },
      { text: 'สมัครหรือรับงาน 1 งานที่จ่ายภายในสัปดาห์', minutes: 45 },
      { text: 'ขอความช่วยเหลือคนที่ไว้ใจ 1 คน เรื่องงานหรือที่พัก', minutes: 20 },
    ],
    toolId: 'RULE-2',
    avoid: 'ลงทุนด้วยเงินกู้หรือใช้เงินสำรองสุดท้าย',
    talkTo: 'ครอบครัวหรือเพื่อนที่ไว้ใจ — ขอความช่วยเหลือตรงๆ',
  },
};

const PRESSURE_RULES: Record<Exclude<LifePressure, 'SHORT'>, PressureRule> = {
  DEBT: {
    focus: 'รู้หนี้ทั้งหมด แล้วเจรจาให้จ่ายไหวโดยไม่ก่อหนี้ใหม่',
    steps: [
      { text: 'เขียนหนี้ทุกก้อน พร้อมดอกเบี้ยและวันครบกำหนด', minutes: 30 },
      { text: 'เรียงก้อนที่ดอกสูงสุดขึ้นก่อน', minutes: 15 },
      { text: 'เจรจาขอปรับตารางจ่ายก่อนขาดนัด', minutes: 30 },
    ],
    toolId: 'RULE-3',
    avoid: 'กู้นอกระบบหรือเซ็นค้ำให้คนอื่น',
    talkTo: 'เจ้าหนี้และคนที่ไว้ใจ — ขอตัวเลขที่จ่ายไหวจริง',
  },
  UNSTABLE: {
    focus: 'หาแหล่งรายได้ที่สองก่อนรายได้หลักหมด',
    steps: [
      { text: 'แยกงานที่ทำเงินดีที่สุด 20% ออกจากงานที่กินเวลา', minutes: 30 },
      { text: 'หาแหล่งรายได้สำรอง 2 ทางที่เริ่มได้ใน 14 วัน', minutes: 45 },
      { text: 'เก็บเงินสำรอง 1 เดือน แยกบัญชี', minutes: 20 },
    ],
    toolId: 'D2.03',
    avoid: 'พึ่งรายได้ทางเดียว 100% หรือรับงานจนไม่มีเวลาเก็บ',
    talkTo: 'คนในวงงานและลูกค้าเก่า — ถามว่าอะไรกำลังขาด',
  },
  CHEATED: {
    focus: 'หยุดจ่ายก่อน ตรวจให้จบ แล้วเก็บหลักฐานให้ครบ',
    steps: [
      { text: 'หยุดโอนหรือจ่ายเพิ่มทุกกรณี จนกว่าจะตรวจเสร็จ', minutes: 10 },
      { text: 'เก็บแชต สัญญา ใบเสร็จ และชื่อบัญชีให้ครบ', minutes: 20 },
      { text: 'ตรวจชื่อบัญชีกับแอปธนาคารหรือเว็บหน่วยงานทางการ', minutes: 30 },
    ],
    toolId: 'D2.06',
    avoid: 'โอนเพิ่มเพื่อปลดล็อก หรือจ่ายค่าดำเนินการ',
    talkTo: 'ธนาคารหรือตำรวจ และคนที่เคยเจอเคสเดียวกัน — เล่าเวลาที่เกิด',
  },
  START: {
    focus: 'ขายให้ได้ 3 รายก่อนลงทุนซื้อของ',
    steps: [
      { text: 'เขียนลูกค้า 3 กลุ่มที่จ่ายจริงและสิ่งที่เขายอมจ่าย', minutes: 30 },
      { text: 'ลองขายหรือขอใบเสนอราคากับ 3 รายก่อนซื้อของ', minutes: 45 },
      { text: 'คำนวณต้นทุนต่อหน่วยและตั้งราคาไม่ต่ำกว่าทุน', minutes: 30 },
    ],
    toolId: 'D2.05',
    avoid: 'ซื้อหรือเช่าอุปกรณ์เต็มชุดก่อนมีลูกค้า',
    talkTo: 'คนที่ทำธุรกิจเดียวกัน — ถามต้นทุนจริง',
  },
};

const TIME_NOTES: Record<LifeTime, string> = {
  LOW: 'มีเวลาไม่ถึง 2 ชม./สัปดาห์: ทำข้อ 1 ให้จบก่อน แล้วแบ่งข้อ 2-3 วันละ 20 นาที',
  MID: 'มีเวลา 2-5 ชม./สัปดาห์: ทำครบ 3 ข้อได้ในสัปดาห์นี้',
  HIGH: 'มีเวลามากกว่า 5 ชม./สัปดาห์: ทำครบ 3 ข้อ แล้วตั้งวันตรวจผลอีกครั้งใน 7 วัน',
};

export const isCompleteSituation = (
  situation: Partial<LifeSituation>
): situation is LifeSituation => Boolean(situation.income && situation.pressure && situation.time);

export const buildLifePlan = (situation: LifeSituation): LifePlan => {
  const rule =
    situation.pressure === 'SHORT'
      ? SHORT_RULES[situation.income]
      : PRESSURE_RULES[situation.pressure];

  return {
    headline: `${LIFE_INCOME_LABEL[situation.income]} • ${LIFE_PRESSURE_LABEL[situation.pressure]}`,
    focus: rule.focus,
    steps: rule.steps,
    totalMinutes: rule.steps.reduce((sum, step) => sum + step.minutes, 0),
    toolId: rule.toolId,
    avoid: rule.avoid,
    talkTo: rule.talkTo,
    timeNote: TIME_NOTES[situation.time],
  };
};
