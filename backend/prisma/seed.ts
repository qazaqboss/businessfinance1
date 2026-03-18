import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.loanApplication.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const passwordHash = await bcrypt.hash('admin123', 10);

  // Create Organization 1
  const org1 = await prisma.organization.create({
    data: {
      name: 'MFO Казахстан',
      slug: 'mfo-kz',
      plan: 'enterprise',
      isActive: true,
      settings: JSON.stringify({ currency: 'KZT', language: 'ru', timezone: 'Asia/Almaty' }),
    },
  });

  // Create Organization 2
  const org2 = await prisma.organization.create({
    data: {
      name: 'FinTech Group',
      slug: 'fintech-group',
      plan: 'professional',
      isActive: true,
      settings: JSON.stringify({ currency: 'KZT', language: 'ru', timezone: 'Asia/Almaty' }),
    },
  });

  // Create users for Org 1
  const admin1 = await prisma.user.create({
    data: {
      orgId: org1.id,
      email: 'admin@mfo-kz.kz',
      passwordHash,
      firstName: 'Алибек',
      lastName: 'Джаксыбеков',
      role: 'ADMIN',
    },
  });

  const manager1 = await prisma.user.create({
    data: {
      orgId: org1.id,
      email: 'manager@mfo-kz.kz',
      passwordHash,
      firstName: 'Айгерим',
      lastName: 'Нурланова',
      role: 'CREDIT_MANAGER',
    },
  });

  const underwriter1 = await prisma.user.create({
    data: {
      orgId: org1.id,
      email: 'underwriter@mfo-kz.kz',
      passwordHash,
      firstName: 'Бауыржан',
      lastName: 'Сейткали',
      role: 'UNDERWRITER',
    },
  });

  const collector1 = await prisma.user.create({
    data: {
      orgId: org1.id,
      email: 'collector@mfo-kz.kz',
      passwordHash,
      firstName: 'Дана',
      lastName: 'Ахметова',
      role: 'COLLECTOR',
    },
  });

  // Create users for Org 2
  const admin2 = await prisma.user.create({
    data: {
      orgId: org2.id,
      email: 'admin@fintech-group.kz',
      passwordHash,
      firstName: 'Серик',
      lastName: 'Омаров',
      role: 'ADMIN',
    },
  });

  await prisma.user.create({
    data: {
      orgId: org2.id,
      email: 'manager@fintech-group.kz',
      passwordHash,
      firstName: 'Жанар',
      lastName: 'Кенжебаева',
      role: 'CREDIT_MANAGER',
    },
  });

  await prisma.user.create({
    data: {
      orgId: org2.id,
      email: 'underwriter@fintech-group.kz',
      passwordHash,
      firstName: 'Арман',
      lastName: 'Турсынов',
      role: 'UNDERWRITER',
    },
  });

  // Create 15 clients for Org 1
  const clientsData = [
    { iin: '900512345678', firstName: 'Нурлан', lastName: 'Абенов', phone: '+77011234567', email: 'nurlan@mail.kz', city: 'Алматы', employment: 'EMPLOYED', income: 450000, creditScore: 720, riskGrade: 'A' },
    { iin: '850623456789', firstName: 'Гүлнар', lastName: 'Сейтқали', phone: '+77012345678', email: 'gulnar@mail.kz', city: 'Астана', employment: 'EMPLOYED', income: 320000, creditScore: 650, riskGrade: 'B' },
    { iin: '780734567890', firstName: 'Қайрат', lastName: 'Бекенов', phone: '+77013456789', email: null, city: 'Шымкент', employment: 'SELF_EMPLOYED', income: 280000, creditScore: 580, riskGrade: 'C' },
    { iin: '920845678901', firstName: 'Айнур', lastName: 'Жұмабаева', phone: '+77014567890', email: 'ainur@gmail.com', city: 'Алматы', employment: 'EMPLOYED', income: 550000, creditScore: 750, riskGrade: 'A' },
    { iin: '860956789012', firstName: 'Серік', lastName: 'Дюсенов', phone: '+77015678901', email: null, city: 'Алматы', employment: 'EMPLOYED', income: 180000, creditScore: 420, riskGrade: 'D' },
    { iin: '950167890123', firstName: 'Мадина', lastName: 'Ержанова', phone: '+77016789012', email: 'madina@kz.kz', city: 'Астана', employment: 'SELF_EMPLOYED', income: 380000, creditScore: 670, riskGrade: 'B' },
    { iin: '840278901234', firstName: 'Арман', lastName: 'Касымов', phone: '+77017890123', email: null, city: 'Алматы', employment: 'UNEMPLOYED', income: 90000, creditScore: 310, riskGrade: 'E' },
    { iin: '910389012345', firstName: 'Дина', lastName: 'Нұрмаханова', phone: '+77018901234', email: 'dina@mail.kz', city: 'Шымкент', employment: 'EMPLOYED', income: 420000, creditScore: 700, riskGrade: 'A' },
    { iin: '880490123456', firstName: 'Болат', lastName: 'Оспанов', phone: '+77019012345', email: null, city: 'Қарағанды', employment: 'RETIRED', income: 130000, creditScore: 500, riskGrade: 'C' },
    { iin: '930501234567', firstName: 'Жанна', lastName: 'Алиева', phone: '+77010123456', email: 'zhanna@gmail.com', city: 'Алматы', employment: 'EMPLOYED', income: 620000, creditScore: 780, riskGrade: 'A' },
    { iin: '870612345670', firstName: 'Тимур', lastName: 'Рахимов', phone: '+77011234560', email: null, city: 'Астана', employment: 'EMPLOYED', income: 350000, creditScore: 630, riskGrade: 'B' },
    { iin: '900723456781', firstName: 'Сауле', lastName: 'Бектурова', phone: '+77012345671', email: 'saule@kz.kz', city: 'Алматы', employment: 'SELF_EMPLOYED', income: 290000, creditScore: 560, riskGrade: 'C' },
    { iin: '960834567892', firstName: 'Еркебулан', lastName: 'Жансеитов', phone: '+77013456782', email: null, city: 'Астана', employment: 'EMPLOYED', income: 480000, creditScore: 710, riskGrade: 'A' },
    { iin: '850945678903', firstName: 'Акмарал', lastName: 'Сакенова', phone: '+77014567893', email: 'akmaral@mail.kz', city: 'Шымкент', employment: 'EMPLOYED', income: 260000, creditScore: 470, riskGrade: 'D' },
    { iin: '920056789014', firstName: 'Дәурен', lastName: 'Мусин', phone: '+77015678904', email: null, city: 'Алматы', employment: 'SELF_EMPLOYED', income: 410000, creditScore: 640, riskGrade: 'B' },
  ];

  const clients = [];
  for (const c of clientsData) {
    const addrNum = Math.floor(Math.random() * 200) + 1;
    const aptNum = Math.floor(Math.random() * 100) + 1;
    const client = await prisma.client.create({
      data: {
        orgId: org1.id,
        iin: c.iin,
        firstName: c.firstName,
        lastName: c.lastName,
        phone: c.phone,
        email: c.email,
        city: c.city,
        address: `ул. Абая ${addrNum}, кв. ${aptNum}`,
        employmentType: c.employment,
        monthlyIncome: c.income,
        creditScore: c.creditScore,
        riskGrade: c.riskGrade,
        status: 'ACTIVE',
        createdById: admin1.id,
      },
    });
    clients.push(client);
  }

  // Create loan applications - 10 total
  const purposes = ['Развитие бизнеса', 'Покупка оборудования', 'Пополнение оборотных средств', 'Личные нужды', 'Ремонт', 'Образование'];

  // 5 approved applications that will become loans
  const approvedApps: Array<{ app: typeof clients[0] & { id: string }, client: typeof clients[0], amount: number, term: number }> = [];
  const approvedData = [
    { client: clients[0], amount: 1500000, term: 24, score: 820 },
    { client: clients[3], amount: 2000000, term: 36, score: 800 },
    { client: clients[7], amount: 800000, term: 12, score: 780 },
    { client: clients[9], amount: 3000000, term: 36, score: 850 },
    { client: clients[12], amount: 1200000, term: 18, score: 760 },
  ];

  for (let i = 0; i < approvedData.length; i++) {
    const d = approvedData[i];
    const breakdown = {
      bki: { score: 300, max: 300, label: 'Кредитная история' },
      pti: { score: 200, max: 200, label: 'Долговая нагрузка' },
      income: { score: d.score >= 800 ? 150 : 112, max: 150, label: 'Уровень дохода' },
      employment: { score: 150, max: 150, label: 'Занятость' },
      amount: { score: 75, max: 100, label: 'Сумма кредита' },
      term: { score: 75, max: 100, label: 'Срок кредита' },
    };
    const app = await prisma.loanApplication.create({
      data: {
        orgId: org1.id,
        clientId: d.client.id,
        assignedToId: underwriter1.id,
        amount: d.amount,
        term: d.term,
        purpose: purposes[i % purposes.length],
        status: 'APPROVED',
        scoreTotal: d.score,
        scoreBreakdown: JSON.stringify(breakdown),
        decisionAt: new Date(Date.now() - (i + 1) * 7 * 24 * 60 * 60 * 1000),
        decisionById: manager1.id,
        decisionNotes: 'Заявка одобрена. Кредитный профиль соответствует требованиям.',
      },
    });
    approvedApps.push({ app: app as unknown as typeof clients[0] & { id: string }, client: d.client, amount: d.amount, term: d.term });
  }

  // 2 declined
  for (let i = 0; i < 2; i++) {
    const client = clients[6 + i];
    const score = i === 0 ? 280 : 320;
    const breakdown = {
      bki: { score: 0, max: 300, label: 'Кредитная история' },
      pti: { score: 0, max: 200, label: 'Долговая нагрузка' },
      income: { score: 37, max: 150, label: 'Уровень дохода' },
      employment: { score: i === 0 ? 0 : 75, max: 150, label: 'Занятость' },
      amount: { score: 100, max: 100, label: 'Сумма кредита' },
      term: { score: 100, max: 100, label: 'Срок кредита' },
    };
    await prisma.loanApplication.create({
      data: {
        orgId: org1.id,
        clientId: client.id,
        amount: 500000,
        term: 12,
        purpose: 'Личные нужды',
        status: 'DECLINED',
        scoreTotal: score,
        scoreBreakdown: JSON.stringify(breakdown),
        decisionAt: new Date(Date.now() - (i + 1) * 3 * 24 * 60 * 60 * 1000),
        decisionById: manager1.id,
        decisionNotes: 'Отказано. Низкий кредитный скоринг и высокая долговая нагрузка.',
      },
    });
  }

  // 2 manual review
  for (let i = 0; i < 2; i++) {
    const client = clients[10 + i];
    const score = 520 + i * 30;
    const breakdown = {
      bki: { score: 225, max: 300, label: 'Кредитная история' },
      pti: { score: 150, max: 200, label: 'Долговая нагрузка' },
      income: { score: 75, max: 150, label: 'Уровень дохода' },
      employment: { score: 100, max: 150, label: 'Занятость' },
      amount: { score: 75, max: 100, label: 'Сумма кредита' },
      term: { score: 75, max: 100, label: 'Срок кредита' },
    };
    await prisma.loanApplication.create({
      data: {
        orgId: org1.id,
        clientId: client.id,
        assignedToId: underwriter1.id,
        amount: 750000,
        term: 18,
        purpose: 'Развитие бизнеса',
        status: 'MANUAL_REVIEW',
        scoreTotal: score,
        scoreBreakdown: JSON.stringify(breakdown),
      },
    });
  }

  // 1 submitted
  await prisma.loanApplication.create({
    data: {
      orgId: org1.id,
      clientId: clients[14].id,
      amount: 1000000,
      term: 24,
      purpose: 'Покупка оборудования',
      status: 'SUBMITTED',
    },
  });

  // Create Loans for approved applications
  const now = new Date();
  const loans = [];
  const interestRates = [0.24, 0.22, 0.28, 0.20, 0.25];

  for (let i = 0; i < approvedApps.length; i++) {
    const { app, client, amount, term } = approvedApps[i];
    const rate = interestRates[i];
    const startDate = new Date(now.getTime() - (5 - i) * 30 * 24 * 60 * 60 * 1000);
    const endDate = new Date(startDate.getTime() + term * 30 * 24 * 60 * 60 * 1000);
    const monthlyPayment = (amount * (rate / 12)) / (1 - Math.pow(1 + rate / 12, -term));
    const outstanding = i < 3 ? amount * 0.8 : amount;

    const loan = await prisma.loan.create({
      data: {
        orgId: org1.id,
        applicationId: app.id,
        clientId: client.id,
        principalAmount: amount,
        outstandingBalance: outstanding,
        interestRate: rate,
        termMonths: term,
        startDate,
        endDate,
        status: 'ACTIVE',
        nextPaymentDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
        nextPaymentAmount: parseFloat(monthlyPayment.toFixed(2)),
        disbursedAt: startDate,
      },
    });
    loans.push(loan);
  }

  // Create payments for first 3 loans
  const paymentCounts = [6, 5, 3];
  const methods = ['BANK_TRANSFER', 'CASH', 'ONLINE', 'CARD'];

  for (let i = 0; i < 3; i++) {
    const loan = loans[i];
    const count = paymentCounts[i];
    const monthlyRate = parseFloat(loan.interestRate.toString()) / 12;
    let remainingBalance = parseFloat(loan.principalAmount.toString());

    for (let j = 0; j < count; j++) {
      const interest = remainingBalance * monthlyRate;
      const totalPayment = parseFloat(loan.nextPaymentAmount?.toString() || '50000');
      const principal = Math.min(totalPayment - interest, remainingBalance);
      remainingBalance -= principal;

      const paidAt = new Date(loan.startDate.getTime() + (j + 1) * 30 * 24 * 60 * 60 * 1000);

      await prisma.payment.create({
        data: {
          orgId: org1.id,
          loanId: loan.id,
          amount: totalPayment,
          principal: parseFloat(principal.toFixed(2)),
          interest: parseFloat(interest.toFixed(2)),
          penalty: 0,
          method: methods[j % methods.length],
          status: 'COMPLETED',
          paidAt,
          createdById: collector1.id,
        },
      });
    }
  }

  // Create a few clients for Org 2
  await prisma.client.create({
    data: {
      orgId: org2.id,
      iin: '900112233445',
      firstName: 'Асхат',
      lastName: 'Бегалин',
      phone: '+77021234567',
      city: 'Астана',
      employmentType: 'EMPLOYED',
      monthlyIncome: 400000,
      creditScore: 680,
      riskGrade: 'B',
      status: 'ACTIVE',
      createdById: admin2.id,
    },
  });

  console.log('Seeding completed successfully!');
  console.log(`Organization 1: ${org1.name} (${org1.slug})`);
  console.log(`Organization 2: ${org2.name} (${org2.slug})`);
  console.log(`Created ${clients.length} clients for org1`);
  console.log(`Created ${loans.length} loans for org1`);
  console.log('Login credentials: admin@mfo-kz.kz / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
