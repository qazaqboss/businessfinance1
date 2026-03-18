export enum UserRole {
  ADMIN = 'ADMIN',
  CREDIT_MANAGER = 'CREDIT_MANAGER',
  UNDERWRITER = 'UNDERWRITER',
  COLLECTOR = 'COLLECTOR',
  ACCOUNTANT = 'ACCOUNTANT',
  ANALYST = 'ANALYST',
}

export enum EmploymentType {
  EMPLOYED = 'EMPLOYED',
  SELF_EMPLOYED = 'SELF_EMPLOYED',
  UNEMPLOYED = 'UNEMPLOYED',
  RETIRED = 'RETIRED',
}

export enum RiskGrade {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  UNKNOWN = 'UNKNOWN',
}

export enum ClientStatus {
  ACTIVE = 'ACTIVE',
  BLACKLISTED = 'BLACKLISTED',
  ARCHIVED = 'ARCHIVED',
}

export enum ApplicationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  SCORING = 'SCORING',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  APPROVED = 'APPROVED',
  DECLINED = 'DECLINED',
  CANCELLED = 'CANCELLED',
}

export enum LoanStatus {
  ACTIVE = 'ACTIVE',
  PAID = 'PAID',
  DEFAULTED = 'DEFAULTED',
  WRITTEN_OFF = 'WRITTEN_OFF',
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  ONLINE = 'ONLINE',
  CARD = 'CARD',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: string;
  isActive: boolean;
  settings: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  orgId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  organization?: Organization;
}

export interface Client {
  id: string;
  orgId: string;
  iin: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  employmentType: EmploymentType;
  monthlyIncome: number | string;
  creditScore: number;
  riskGrade: RiskGrade;
  status: ClientStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { loans: number; applications: number };
}

export interface ScoreBreakdown {
  bki: { score: number; max: number; label: string };
  pti: { score: number; max: number; label: string };
  income: { score: number; max: number; label: string };
  employment: { score: number; max: number; label: string };
  amount: { score: number; max: number; label: string };
  term: { score: number; max: number; label: string };
}

export interface LoanApplication {
  id: string;
  orgId: string;
  clientId: string;
  assignedToId?: string | null;
  amount: number | string;
  term: number;
  purpose: string;
  status: ApplicationStatus;
  scoreTotal?: number | null;
  scoreBreakdown?: ScoreBreakdown | null;
  decisionAt?: string | null;
  decisionById?: string | null;
  decisionNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  client?: Pick<Client, 'id' | 'firstName' | 'lastName' | 'iin'>;
  assignedTo?: Pick<User, 'id' | 'firstName' | 'lastName' | 'role'> | null;
  decisionBy?: Pick<User, 'id' | 'firstName' | 'lastName'> | null;
  loan?: Loan | null;
}

export interface Loan {
  id: string;
  orgId: string;
  applicationId: string;
  clientId: string;
  principalAmount: number | string;
  outstandingBalance: number | string;
  interestRate: number | string;
  termMonths: number;
  startDate: string;
  endDate: string;
  status: LoanStatus;
  nextPaymentDate?: string | null;
  nextPaymentAmount?: number | string | null;
  disbursedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  client?: Pick<Client, 'id' | 'firstName' | 'lastName' | 'iin'>;
  payments?: Payment[];
  _count?: { payments: number };
}

export interface Payment {
  id: string;
  orgId: string;
  loanId: string;
  amount: number | string;
  principal: number | string;
  interest: number | string;
  penalty: number | string;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string;
  notes?: string | null;
  createdById: string;
  createdAt: string;
  loan?: Loan & { client?: Pick<Client, 'firstName' | 'lastName' | 'iin'> };
  createdBy?: Pick<User, 'firstName' | 'lastName'>;
}

export interface ScheduleItem {
  period: number;
  paymentDate: string;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface MonthlyDisbursement {
  month: string;
  amount: number;
  count: number;
}

export interface RiskGradePortfolio {
  grade: string;
  count: number;
  totalAmount: number;
}

export interface ApplicationFunnelItem {
  status: string;
  count: number;
}

export interface DashboardStats {
  totalClients: number;
  activeClients: number;
  totalApplications: number;
  approvedApplications: number;
  declinedApplications: number;
  pendingApplications: number;
  totalLoans: number;
  activeLoans: number;
  paidLoans: number;
  defaultedLoans: number;
  totalDisbursed: number;
  totalOutstanding: number;
  collectionRate: number;
  approvalRate: number;
  avgLoanAmount: number;
  avgScore: number;
  monthlyDisbursements: MonthlyDisbursement[];
  portfolioByRiskGrade: RiskGradePortfolio[];
  applicationFunnel: ApplicationFunnelItem[];
  recentApplications: LoanApplication[];
  recentPayments: Payment[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiError {
  success: false;
  error: string;
  details?: Array<{ field: string; message: string }>;
}
