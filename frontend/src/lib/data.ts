// In-memory seed data store for Vercel deployment (ephemeral filesystem)
// Mirrors the backend Prisma seed data

export const ORGANIZATIONS = [
  {
    id: 'org1',
    name: 'MFO Казахстан',
    slug: 'mfo-kz',
    plan: 'enterprise',
    isActive: true,
    settings: JSON.stringify({ currency: 'KZT', language: 'ru', timezone: 'Asia/Almaty' }),
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'org2',
    name: 'FinTech Group',
    slug: 'fintech-group',
    plan: 'professional',
    isActive: true,
    settings: JSON.stringify({ currency: 'KZT', language: 'ru', timezone: 'Asia/Almaty' }),
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

export const USERS = [
  {
    id: 'user1',
    orgId: 'org1',
    email: 'admin@mfo-kz.kz',
    password: 'admin123',
    firstName: 'Алибек',
    lastName: 'Джаксыбеков',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user2',
    orgId: 'org1',
    email: 'manager@mfo-kz.kz',
    password: 'admin123',
    firstName: 'Айгерим',
    lastName: 'Нурланова',
    role: 'CREDIT_MANAGER',
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user3',
    orgId: 'org1',
    email: 'underwriter@mfo-kz.kz',
    password: 'admin123',
    firstName: 'Бауыржан',
    lastName: 'Сейткали',
    role: 'UNDERWRITER',
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user4',
    orgId: 'org1',
    email: 'collector@mfo-kz.kz',
    password: 'admin123',
    firstName: 'Дана',
    lastName: 'Ахметова',
    role: 'COLLECTOR',
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user5',
    orgId: 'org2',
    email: 'admin@fintech-group.kz',
    password: 'admin123',
    firstName: 'Серик',
    lastName: 'Омаров',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user6',
    orgId: 'org2',
    email: 'manager@fintech-group.kz',
    password: 'admin123',
    firstName: 'Жанар',
    lastName: 'Кенжебаева',
    role: 'CREDIT_MANAGER',
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

const now = new Date();
const msPerDay = 24 * 60 * 60 * 1000;

export const CLIENTS = [
  {
    id: 'client1',
    orgId: 'org1',
    iin: '900512345678',
    firstName: 'Нурлан',
    lastName: 'Абенов',
    phone: '+77011234567',
    email: 'nurlan@mail.kz',
    city: 'Алматы',
    address: 'ул. Абая 42, кв. 15',
    employmentType: 'EMPLOYED',
    monthlyIncome: 450000,
    creditScore: 720,
    riskGrade: 'A',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 120 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 5 * msPerDay).toISOString(),
  },
  {
    id: 'client2',
    orgId: 'org1',
    iin: '850623456789',
    firstName: 'Гүлнар',
    lastName: 'Сейтқали',
    phone: '+77012345678',
    email: 'gulnar@mail.kz',
    city: 'Астана',
    address: 'ул. Абая 78, кв. 23',
    employmentType: 'EMPLOYED',
    monthlyIncome: 320000,
    creditScore: 650,
    riskGrade: 'B',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 115 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 10 * msPerDay).toISOString(),
  },
  {
    id: 'client3',
    orgId: 'org1',
    iin: '780734567890',
    firstName: 'Қайрат',
    lastName: 'Бекенов',
    phone: '+77013456789',
    email: null,
    city: 'Шымкент',
    address: 'ул. Абая 15, кв. 7',
    employmentType: 'SELF_EMPLOYED',
    monthlyIncome: 280000,
    creditScore: 580,
    riskGrade: 'C',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 110 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 8 * msPerDay).toISOString(),
  },
  {
    id: 'client4',
    orgId: 'org1',
    iin: '920845678901',
    firstName: 'Айнур',
    lastName: 'Жұмабаева',
    phone: '+77014567890',
    email: 'ainur@gmail.com',
    city: 'Алматы',
    address: 'ул. Абая 101, кв. 45',
    employmentType: 'EMPLOYED',
    monthlyIncome: 550000,
    creditScore: 750,
    riskGrade: 'A',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 105 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 3 * msPerDay).toISOString(),
  },
  {
    id: 'client5',
    orgId: 'org1',
    iin: '860956789012',
    firstName: 'Серік',
    lastName: 'Дюсенов',
    phone: '+77015678901',
    email: null,
    city: 'Алматы',
    address: 'ул. Абая 33, кв. 12',
    employmentType: 'EMPLOYED',
    monthlyIncome: 180000,
    creditScore: 420,
    riskGrade: 'D',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 100 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 15 * msPerDay).toISOString(),
  },
  {
    id: 'client6',
    orgId: 'org1',
    iin: '950167890123',
    firstName: 'Мадина',
    lastName: 'Ержанова',
    phone: '+77016789012',
    email: 'madina@kz.kz',
    city: 'Астана',
    address: 'ул. Абая 55, кв. 28',
    employmentType: 'SELF_EMPLOYED',
    monthlyIncome: 380000,
    creditScore: 670,
    riskGrade: 'B',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 95 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 7 * msPerDay).toISOString(),
  },
  {
    id: 'client7',
    orgId: 'org1',
    iin: '840278901234',
    firstName: 'Арман',
    lastName: 'Касымов',
    phone: '+77017890123',
    email: null,
    city: 'Алматы',
    address: 'ул. Абая 22, кв. 3',
    employmentType: 'UNEMPLOYED',
    monthlyIncome: 90000,
    creditScore: 310,
    riskGrade: 'E',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 90 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 20 * msPerDay).toISOString(),
  },
  {
    id: 'client8',
    orgId: 'org1',
    iin: '910389012345',
    firstName: 'Дина',
    lastName: 'Нұрмаханова',
    phone: '+77018901234',
    email: 'dina@mail.kz',
    city: 'Шымкент',
    address: 'ул. Абая 67, кв. 31',
    employmentType: 'EMPLOYED',
    monthlyIncome: 420000,
    creditScore: 700,
    riskGrade: 'A',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 85 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 4 * msPerDay).toISOString(),
  },
  {
    id: 'client9',
    orgId: 'org1',
    iin: '880490123456',
    firstName: 'Болат',
    lastName: 'Оспанов',
    phone: '+77019012345',
    email: null,
    city: 'Қарағанды',
    address: 'ул. Абая 89, кв. 17',
    employmentType: 'RETIRED',
    monthlyIncome: 130000,
    creditScore: 500,
    riskGrade: 'C',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 80 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 12 * msPerDay).toISOString(),
  },
  {
    id: 'client10',
    orgId: 'org1',
    iin: '930501234567',
    firstName: 'Жанна',
    lastName: 'Алиева',
    phone: '+77010123456',
    email: 'zhanna@gmail.com',
    city: 'Алматы',
    address: 'ул. Абая 190, кв. 88',
    employmentType: 'EMPLOYED',
    monthlyIncome: 620000,
    creditScore: 780,
    riskGrade: 'A',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 75 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 2 * msPerDay).toISOString(),
  },
  {
    id: 'client11',
    orgId: 'org1',
    iin: '870612345670',
    firstName: 'Тимур',
    lastName: 'Рахимов',
    phone: '+77011234560',
    email: null,
    city: 'Астана',
    address: 'ул. Абая 44, кв. 9',
    employmentType: 'EMPLOYED',
    monthlyIncome: 350000,
    creditScore: 630,
    riskGrade: 'B',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 70 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 6 * msPerDay).toISOString(),
  },
  {
    id: 'client12',
    orgId: 'org1',
    iin: '900723456781',
    firstName: 'Сауле',
    lastName: 'Бектурова',
    phone: '+77012345671',
    email: 'saule@kz.kz',
    city: 'Алматы',
    address: 'ул. Абая 130, кв. 52',
    employmentType: 'SELF_EMPLOYED',
    monthlyIncome: 290000,
    creditScore: 560,
    riskGrade: 'C',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 65 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 9 * msPerDay).toISOString(),
  },
  {
    id: 'client13',
    orgId: 'org1',
    iin: '960834567892',
    firstName: 'Еркебулан',
    lastName: 'Жансеитов',
    phone: '+77013456782',
    email: null,
    city: 'Астана',
    address: 'ул. Абая 77, кв. 40',
    employmentType: 'EMPLOYED',
    monthlyIncome: 480000,
    creditScore: 710,
    riskGrade: 'A',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 60 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 1 * msPerDay).toISOString(),
  },
  {
    id: 'client14',
    orgId: 'org1',
    iin: '850945678903',
    firstName: 'Акмарал',
    lastName: 'Сакенова',
    phone: '+77014567893',
    email: 'akmaral@mail.kz',
    city: 'Шымкент',
    address: 'ул. Абая 11, кв. 5',
    employmentType: 'EMPLOYED',
    monthlyIncome: 260000,
    creditScore: 470,
    riskGrade: 'D',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 55 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 18 * msPerDay).toISOString(),
  },
  {
    id: 'client15',
    orgId: 'org1',
    iin: '920056789014',
    firstName: 'Дәурен',
    lastName: 'Мусин',
    phone: '+77015678904',
    email: null,
    city: 'Алматы',
    address: 'ул. Абая 163, кв. 71',
    employmentType: 'SELF_EMPLOYED',
    monthlyIncome: 410000,
    creditScore: 640,
    riskGrade: 'B',
    status: 'ACTIVE',
    createdById: 'user1',
    notes: null,
    createdAt: new Date(now.getTime() - 50 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 11 * msPerDay).toISOString(),
  },
  // Org2 clients
  {
    id: 'client16',
    orgId: 'org2',
    iin: '900112233445',
    firstName: 'Асхат',
    lastName: 'Бегалин',
    phone: '+77021234567',
    email: null,
    city: 'Астана',
    address: 'ул. Достык 50, кв. 10',
    employmentType: 'EMPLOYED',
    monthlyIncome: 400000,
    creditScore: 680,
    riskGrade: 'B',
    status: 'ACTIVE',
    createdById: 'user5',
    notes: null,
    createdAt: new Date(now.getTime() - 40 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 5 * msPerDay).toISOString(),
  },
  {
    id: 'client17',
    orgId: 'org2',
    iin: '910223344556',
    firstName: 'Зарина',
    lastName: 'Токаева',
    phone: '+77022345678',
    email: 'zarina@mail.kz',
    city: 'Алматы',
    address: 'ул. Достык 80, кв. 25',
    employmentType: 'EMPLOYED',
    monthlyIncome: 360000,
    creditScore: 660,
    riskGrade: 'B',
    status: 'ACTIVE',
    createdById: 'user5',
    notes: null,
    createdAt: new Date(now.getTime() - 35 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 3 * msPerDay).toISOString(),
  },
  {
    id: 'client18',
    orgId: 'org2',
    iin: '880334455667',
    firstName: 'Нұрғали',
    lastName: 'Бекбосынов',
    phone: '+77023456789',
    email: null,
    city: 'Астана',
    address: 'ул. Достык 120, кв. 55',
    employmentType: 'SELF_EMPLOYED',
    monthlyIncome: 520000,
    creditScore: 720,
    riskGrade: 'A',
    status: 'ACTIVE',
    createdById: 'user5',
    notes: null,
    createdAt: new Date(now.getTime() - 30 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 2 * msPerDay).toISOString(),
  },
];

// In-memory mutable store (per-instance, resets on cold start)
let clientsStore = [...CLIENTS];
let applicationsStore: ApplicationRecord[] = [];
let loansStore: LoanRecord[] = [];
let paymentsStore: PaymentRecord[] = [];

export interface ApplicationRecord {
  id: string;
  orgId: string;
  clientId: string;
  assignedToId: string | null;
  amount: number;
  term: number;
  purpose: string;
  status: string;
  scoreTotal: number | null;
  scoreBreakdown: object | null;
  decisionAt: string | null;
  decisionById: string | null;
  decisionNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoanRecord {
  id: string;
  orgId: string;
  applicationId: string;
  clientId: string;
  principalAmount: number;
  outstandingBalance: number;
  interestRate: number;
  termMonths: number;
  startDate: string;
  endDate: string;
  status: string;
  nextPaymentDate: string | null;
  nextPaymentAmount: number | null;
  disbursedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orgId: string;
  loanId: string;
  amount: number;
  principal: number;
  interest: number;
  penalty: number;
  method: string;
  status: string;
  paidAt: string;
  notes: string | null;
  createdById: string;
  createdAt: string;
}

// Seed applications
const approvedData = [
  { clientId: 'client1', amount: 1500000, term: 24, score: 820, purpose: 'Развитие бизнеса', daysAgo: 35 },
  { clientId: 'client4', amount: 2000000, term: 36, score: 800, purpose: 'Покупка оборудования', daysAgo: 28 },
  { clientId: 'client8', amount: 800000, term: 12, score: 780, purpose: 'Пополнение оборотных средств', daysAgo: 21 },
  { clientId: 'client10', amount: 3000000, term: 36, score: 850, purpose: 'Личные нужды', daysAgo: 14 },
  { clientId: 'client13', amount: 1200000, term: 18, score: 760, purpose: 'Ремонт', daysAgo: 7 },
];

for (let i = 0; i < approvedData.length; i++) {
  const d = approvedData[i];
  const scoreBreakdown = {
    bki: { score: 300, max: 300, label: 'Кредитная история' },
    pti: { score: 200, max: 200, label: 'Долговая нагрузка' },
    income: { score: d.score >= 800 ? 150 : 112, max: 150, label: 'Уровень дохода' },
    employment: { score: 150, max: 150, label: 'Занятость' },
    amount: { score: 75, max: 100, label: 'Сумма кредита' },
    term: { score: 75, max: 100, label: 'Срок кредита' },
  };
  applicationsStore.push({
    id: `app${i + 1}`,
    orgId: 'org1',
    clientId: d.clientId,
    assignedToId: 'user3',
    amount: d.amount,
    term: d.term,
    purpose: d.purpose,
    status: 'APPROVED',
    scoreTotal: d.score,
    scoreBreakdown,
    decisionAt: new Date(now.getTime() - d.daysAgo * msPerDay).toISOString(),
    decisionById: 'user2',
    decisionNotes: 'Заявка одобрена. Кредитный профиль соответствует требованиям.',
    createdAt: new Date(now.getTime() - (d.daysAgo + 5) * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - d.daysAgo * msPerDay).toISOString(),
  });
}

// 2 declined
for (let i = 0; i < 2; i++) {
  const score = i === 0 ? 280 : 320;
  const scoreBreakdown = {
    bki: { score: 0, max: 300, label: 'Кредитная история' },
    pti: { score: 0, max: 200, label: 'Долговая нагрузка' },
    income: { score: 37, max: 150, label: 'Уровень дохода' },
    employment: { score: i === 0 ? 0 : 75, max: 150, label: 'Занятость' },
    amount: { score: 100, max: 100, label: 'Сумма кредита' },
    term: { score: 100, max: 100, label: 'Срок кредита' },
  };
  const daysAgo = (i + 1) * 3;
  applicationsStore.push({
    id: `app${6 + i}`,
    orgId: 'org1',
    clientId: i === 0 ? 'client7' : 'client5',
    assignedToId: null,
    amount: 500000,
    term: 12,
    purpose: 'Личные нужды',
    status: 'DECLINED',
    scoreTotal: score,
    scoreBreakdown,
    decisionAt: new Date(now.getTime() - daysAgo * msPerDay).toISOString(),
    decisionById: 'user2',
    decisionNotes: 'Отказано. Низкий кредитный скоринг и высокая долговая нагрузка.',
    createdAt: new Date(now.getTime() - (daysAgo + 3) * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - daysAgo * msPerDay).toISOString(),
  });
}

// 2 manual review
for (let i = 0; i < 2; i++) {
  const score = 520 + i * 30;
  const scoreBreakdown = {
    bki: { score: 225, max: 300, label: 'Кредитная история' },
    pti: { score: 150, max: 200, label: 'Долговая нагрузка' },
    income: { score: 75, max: 150, label: 'Уровень дохода' },
    employment: { score: 100, max: 150, label: 'Занятость' },
    amount: { score: 75, max: 100, label: 'Сумма кредита' },
    term: { score: 75, max: 100, label: 'Срок кредита' },
  };
  applicationsStore.push({
    id: `app${8 + i}`,
    orgId: 'org1',
    clientId: i === 0 ? 'client11' : 'client12',
    assignedToId: 'user3',
    amount: 750000,
    term: 18,
    purpose: 'Развитие бизнеса',
    status: 'MANUAL_REVIEW',
    scoreTotal: score,
    scoreBreakdown,
    decisionAt: null,
    decisionById: null,
    decisionNotes: null,
    createdAt: new Date(now.getTime() - 5 * msPerDay).toISOString(),
    updatedAt: new Date(now.getTime() - 2 * msPerDay).toISOString(),
  });
}

// 1 submitted
applicationsStore.push({
  id: 'app10',
  orgId: 'org1',
  clientId: 'client15',
  assignedToId: null,
  amount: 1000000,
  term: 24,
  purpose: 'Покупка оборудования',
  status: 'SUBMITTED',
  scoreTotal: null,
  scoreBreakdown: null,
  decisionAt: null,
  decisionById: null,
  decisionNotes: null,
  createdAt: new Date(now.getTime() - 1 * msPerDay).toISOString(),
  updatedAt: new Date(now.getTime() - 1 * msPerDay).toISOString(),
});

// Loans for approved applications
const interestRates = [0.24, 0.22, 0.28, 0.20, 0.25];
for (let i = 0; i < 5; i++) {
  const app = applicationsStore[i];
  const rate = interestRates[i];
  const startDate = new Date(now.getTime() - (5 - i) * 30 * msPerDay);
  const endDate = new Date(startDate.getTime() + app.term * 30 * msPerDay);
  const monthlyPayment = (app.amount * (rate / 12)) / (1 - Math.pow(1 + rate / 12, -app.term));
  const outstanding = i < 3 ? app.amount * 0.8 : app.amount;

  loansStore.push({
    id: `loan${i + 1}`,
    orgId: 'org1',
    applicationId: app.id,
    clientId: app.clientId,
    principalAmount: app.amount,
    outstandingBalance: outstanding,
    interestRate: rate,
    termMonths: app.term,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    status: 'ACTIVE',
    nextPaymentDate: new Date(now.getTime() + 15 * msPerDay).toISOString(),
    nextPaymentAmount: parseFloat(monthlyPayment.toFixed(2)),
    disbursedAt: startDate.toISOString(),
    createdAt: startDate.toISOString(),
    updatedAt: new Date(now.getTime() - 1 * msPerDay).toISOString(),
  });
}

// Payments for first 3 loans
const paymentCounts = [6, 5, 3];
const methods = ['BANK_TRANSFER', 'CASH', 'ONLINE', 'CARD'];
let paymentIndex = 1;

for (let i = 0; i < 3; i++) {
  const loan = loansStore[i];
  const count = paymentCounts[i];
  const monthlyRate = loan.interestRate / 12;
  let remainingBalance = loan.principalAmount;

  for (let j = 0; j < count; j++) {
    const interest = remainingBalance * monthlyRate;
    const totalPayment = loan.nextPaymentAmount!;
    const principal = Math.min(totalPayment - interest, remainingBalance);
    remainingBalance -= principal;

    const paidAt = new Date(new Date(loan.startDate).getTime() + (j + 1) * 30 * msPerDay);

    paymentsStore.push({
      id: `pay${paymentIndex++}`,
      orgId: 'org1',
      loanId: loan.id,
      amount: totalPayment,
      principal: parseFloat(principal.toFixed(2)),
      interest: parseFloat(interest.toFixed(2)),
      penalty: 0,
      method: methods[j % methods.length],
      status: 'COMPLETED',
      paidAt: paidAt.toISOString(),
      notes: null,
      createdById: 'user4',
      createdAt: paidAt.toISOString(),
    });
  }
}

// ─── Accessor functions ───────────────────────────────────────────────────────

export function getOrganization(id: string) {
  return ORGANIZATIONS.find((o) => o.id === id) ?? null;
}

export function getUserByEmail(email: string) {
  return USERS.find((u) => u.email === email) ?? null;
}

export function getClients(orgId: string) {
  return clientsStore.filter((c) => c.orgId === orgId);
}

export function getClientById(id: string, orgId: string) {
  return clientsStore.find((c) => c.id === id && c.orgId === orgId) ?? null;
}

export function createClient(data: Omit<typeof CLIENTS[0], 'id'> & { orgId: string }) {
  const id = `client_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const client = { ...data, id } as typeof CLIENTS[0];
  clientsStore.push(client);
  return client;
}

export function updateClient(id: string, orgId: string, data: Partial<typeof CLIENTS[0]>) {
  const idx = clientsStore.findIndex((c) => c.id === id && c.orgId === orgId);
  if (idx === -1) return null;
  clientsStore[idx] = { ...clientsStore[idx], ...data, updatedAt: new Date().toISOString() };
  return clientsStore[idx];
}

export function getApplications(orgId: string) {
  return applicationsStore.filter((a) => a.orgId === orgId);
}

export function getApplicationById(id: string, orgId: string) {
  return applicationsStore.find((a) => a.id === id && a.orgId === orgId) ?? null;
}

export function createApplication(data: Omit<ApplicationRecord, 'id'>) {
  const id = `app_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const app = { ...data, id };
  applicationsStore.push(app);
  return app;
}

export function updateApplication(id: string, orgId: string, data: Partial<ApplicationRecord>) {
  const idx = applicationsStore.findIndex((a) => a.id === id && a.orgId === orgId);
  if (idx === -1) return null;
  applicationsStore[idx] = { ...applicationsStore[idx], ...data, updatedAt: new Date().toISOString() };
  return applicationsStore[idx];
}

export function getLoans(orgId: string) {
  return loansStore.filter((l) => l.orgId === orgId);
}

export function getLoanById(id: string, orgId: string) {
  return loansStore.find((l) => l.id === id && l.orgId === orgId) ?? null;
}

export function getPayments(orgId: string) {
  return paymentsStore.filter((p) => p.orgId === orgId);
}

export function getPaymentsByLoan(loanId: string, orgId: string) {
  return paymentsStore.filter((p) => p.loanId === loanId && p.orgId === orgId);
}

export function createPayment(data: Omit<PaymentRecord, 'id'>) {
  const id = `pay_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const payment = { ...data, id };
  paymentsStore.push(payment);
  return payment;
}

// Enrich helpers
export function enrichApplication(app: ApplicationRecord) {
  const client = clientsStore.find((c) => c.id === app.clientId);
  return {
    ...app,
    client: client
      ? { id: client.id, firstName: client.firstName, lastName: client.lastName, iin: client.iin }
      : null,
    loan: loansStore.find((l) => l.applicationId === app.id) ?? null,
  };
}

export function enrichLoan(loan: LoanRecord) {
  const client = clientsStore.find((c) => c.id === loan.clientId);
  const payments = paymentsStore.filter((p) => p.loanId === loan.id);
  return {
    ...loan,
    client: client
      ? { id: client.id, firstName: client.firstName, lastName: client.lastName, iin: client.iin }
      : null,
    payments,
    _count: { payments: payments.length },
  };
}

export function enrichPayment(payment: PaymentRecord) {
  const loan = loansStore.find((l) => l.id === payment.loanId);
  const client = loan ? clientsStore.find((c) => c.id === loan.clientId) : null;
  return {
    ...payment,
    loan: loan
      ? {
          ...loan,
          client: client
            ? { firstName: client.firstName, lastName: client.lastName, iin: client.iin }
            : null,
        }
      : null,
  };
}

// Scoring algorithm
export function runScoring(client: typeof CLIENTS[0], amount: number, term: number) {
  const creditScore = client.creditScore;
  const income = client.monthlyIncome;
  const employment = client.employmentType;

  // BKI score (0-300)
  let bki = 0;
  if (creditScore >= 750) bki = 300;
  else if (creditScore >= 700) bki = 250;
  else if (creditScore >= 650) bki = 200;
  else if (creditScore >= 600) bki = 150;
  else if (creditScore >= 550) bki = 100;
  else if (creditScore >= 500) bki = 50;
  else bki = 0;

  // PTI score (0-200): assume monthly payment is ~amount/term*1.2
  const estimatedMonthlyPayment = (amount / term) * 1.2;
  const pti = estimatedMonthlyPayment / income;
  let ptiScore = 0;
  if (pti <= 0.3) ptiScore = 200;
  else if (pti <= 0.4) ptiScore = 150;
  else if (pti <= 0.5) ptiScore = 100;
  else if (pti <= 0.6) ptiScore = 50;
  else ptiScore = 0;

  // Income score (0-150)
  let incomeScore = 0;
  if (income >= 500000) incomeScore = 150;
  else if (income >= 400000) incomeScore = 120;
  else if (income >= 300000) incomeScore = 90;
  else if (income >= 200000) incomeScore = 60;
  else if (income >= 100000) incomeScore = 30;
  else incomeScore = 0;

  // Employment score (0-150)
  let employmentScore = 0;
  if (employment === 'EMPLOYED') employmentScore = 150;
  else if (employment === 'SELF_EMPLOYED') employmentScore = 100;
  else if (employment === 'RETIRED') employmentScore = 75;
  else employmentScore = 0;

  // Amount score (0-100)
  let amountScore = 100;
  if (amount > 5000000) amountScore = 50;
  else if (amount > 3000000) amountScore = 75;

  // Term score (0-100)
  let termScore = 100;
  if (term > 36) termScore = 50;
  else if (term > 24) termScore = 75;

  const total = bki + ptiScore + incomeScore + employmentScore + amountScore + termScore;

  return {
    total,
    breakdown: {
      bki: { score: bki, max: 300, label: 'Кредитная история' },
      pti: { score: ptiScore, max: 200, label: 'Долговая нагрузка' },
      income: { score: incomeScore, max: 150, label: 'Уровень дохода' },
      employment: { score: employmentScore, max: 150, label: 'Занятость' },
      amount: { score: amountScore, max: 100, label: 'Сумма кредита' },
      term: { score: termScore, max: 100, label: 'Срок кредита' },
    },
    recommendation: total >= 700 ? 'APPROVE' : total >= 500 ? 'MANUAL_REVIEW' : 'DECLINE',
  };
}
