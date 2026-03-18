'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { clientsApi, applicationsApi } from '@/lib/api';
import type { Client, LoanApplication } from '@/types';
import { ClientStatus, RiskGrade } from '@/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import clsx from 'clsx';

const RISK_BADGE: Record<string, string> = {
  A: 'bg-green-100 text-green-700',
  B: 'bg-blue-100 text-blue-700',
  C: 'bg-yellow-100 text-yellow-700',
  D: 'bg-orange-100 text-orange-700',
  E: 'bg-red-100 text-red-700',
  UNKNOWN: 'bg-slate-100 text-slate-500',
};

const APP_STATUS_BADGE: Record<string, string> = {
  SUBMITTED: 'bg-blue-100 text-blue-700',
  SCORING: 'bg-purple-100 text-purple-700',
  MANUAL_REVIEW: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  DECLINED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-slate-100 text-slate-500',
};

const APP_STATUS_LABELS: Record<string, string> = {
  SUBMITTED: 'Подана',
  SCORING: 'Скоринг',
  MANUAL_REVIEW: 'На проверке',
  APPROVED: 'Одобрена',
  DECLINED: 'Отклонена',
  CANCELLED: 'Отменена',
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  EMPLOYED: 'Наёмный работник',
  SELF_EMPLOYED: 'Самозанятый',
  UNEMPLOYED: 'Безработный',
  RETIRED: 'Пенсионер',
};

interface ClientWithRelations extends Client {
  applications: LoanApplication[];
  loans: Array<{
    id: string;
    principalAmount: number;
    outstandingBalance: number;
    status: string;
    startDate: string;
    endDate: string;
    _count: { payments: number };
  }>;
}

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;
  const [client, setClient] = useState<ClientWithRelations | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAppForm, setShowAppForm] = useState(false);
  const [appForm, setAppForm] = useState({ amount: '', term: '12', purpose: 'Развитие бизнеса' });
  const [appLoading, setAppLoading] = useState(false);
  const [appError, setAppError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await clientsApi.get(clientId);
        setClient(res.data as unknown as ClientWithRelations);
      } catch {
        router.push('/clients');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [clientId, router]);

  const handleBlacklist = async () => {
    if (!client || !confirm('Добавить клиента в черный список?')) return;
    await clientsApi.update(clientId, { status: ClientStatus.BLACKLISTED });
    setClient({ ...client, status: ClientStatus.BLACKLISTED });
  };

  const handleNewApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppLoading(true);
    setAppError('');
    try {
      await applicationsApi.create({
        clientId,
        amount: parseFloat(appForm.amount),
        term: parseInt(appForm.term),
        purpose: appForm.purpose,
      });
      setShowAppForm(false);
      // Reload client
      const res = await clientsApi.get(clientId);
      setClient(res.data as unknown as ClientWithRelations);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setAppError(axiosErr.response?.data?.error || 'Ошибка создания заявки');
    } finally {
      setAppLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 bg-white rounded-xl" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-48 bg-white rounded-xl" />
          <div className="h-48 bg-white rounded-xl" />
        </div>
      </div>
    );
  }

  if (!client) return null;

  const scorePercentage = Math.min(100, (client.creditScore / 1000) * 100);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xl font-bold">
              {client.firstName[0]}{client.lastName[0]}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">{client.lastName} {client.firstName}</h1>
              <p className="text-sm text-slate-500 font-mono mt-0.5">ИИН: {client.iin}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-medium', RISK_BADGE[client.riskGrade])}>
                  Риск {client.riskGrade}
                </span>
                <span className={clsx(
                  'px-2.5 py-0.5 rounded-full text-xs font-medium',
                  client.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                  client.status === 'BLACKLISTED' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'
                )}>
                  {client.status === 'ACTIVE' ? 'Активный' : client.status === 'BLACKLISTED' ? 'Черный список' : 'Архив'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowAppForm(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
            >
              Новая заявка
            </button>
            {client.status === 'ACTIVE' && (
              <button
                onClick={handleBlacklist}
                className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 text-sm font-medium rounded-lg transition"
              >
                В черный список
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact & personal info */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Контактная информация</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="text-sm text-slate-700">{client.phone}</span>
            </div>
            {client.email && (
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-slate-700">{client.email}</span>
              </div>
            )}
            {(client.city || client.address) && (
              <div className="flex items-start gap-3">
                <svg className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm text-slate-700">{[client.city, client.address].filter(Boolean).join(', ')}</span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Занятость</span>
              <span className="font-medium text-slate-700">{EMPLOYMENT_LABELS[client.employmentType] || client.employmentType}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Ежемесячный доход</span>
              <span className="font-medium text-slate-700">{Number(client.monthlyIncome).toLocaleString('ru')} ₸</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Заявок</span>
              <span className="font-medium">{client.applications?.length || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Займов</span>
              <span className="font-medium">{client.loans?.length || 0}</span>
            </div>
          </div>
        </div>

        {/* Risk Profile */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Кредитный профиль</h2>

          <div className="text-center mb-4">
            <p className="text-4xl font-bold text-slate-800">{client.creditScore}</p>
            <p className="text-sm text-slate-500 mt-1">Кредитный скор</p>
          </div>

          {/* Score gauge */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>0</span>
              <span>1000</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={clsx(
                  'h-full rounded-full transition-all duration-500',
                  client.creditScore >= 700 ? 'bg-green-500' :
                  client.creditScore >= 600 ? 'bg-blue-500' :
                  client.creditScore >= 500 ? 'bg-yellow-500' :
                  client.creditScore >= 400 ? 'bg-orange-500' : 'bg-red-500'
                )}
                style={{ width: `${scorePercentage}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1 mt-4">
            {['E', 'D', 'C', 'B', 'A'].map((grade) => (
              <div
                key={grade}
                className={clsx(
                  'text-center py-2 rounded-lg text-xs font-bold border-2 transition',
                  client.riskGrade === grade
                    ? RISK_BADGE[grade] + ' border-current shadow-sm'
                    : 'border-slate-100 text-slate-300'
                )}
              >
                {grade}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Loan History */}
      {client.loans && client.loans.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">История займов</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Сумма</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Остаток</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Статус</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Дата начала</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Платежей</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {client.loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{Number(loan.principalAmount).toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-3">{Number(loan.outstandingBalance).toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-3">
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium',
                        loan.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                        loan.status === 'PAID' ? 'bg-blue-100 text-blue-700' :
                        'bg-red-100 text-red-700'
                      )}>
                        {loan.status === 'ACTIVE' ? 'Активный' : loan.status === 'PAID' ? 'Погашен' : loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{format(new Date(loan.startDate), 'd MMM yyyy', { locale: ru })}</td>
                    <td className="px-4 py-3 text-slate-500">{loan._count?.payments || 0}</td>
                    <td className="px-4 py-3">
                      <Link href={`/loans/${loan.id}`} className="text-blue-600 hover:underline text-xs">Открыть</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Application History */}
      {client.applications && client.applications.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">История заявок</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Сумма</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Срок</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Цель</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Скор</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Статус</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Дата</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {client.applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{Number(app.amount).toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-3">{app.term} мес.</td>
                    <td className="px-4 py-3 text-slate-500 max-w-[140px] truncate">{app.purpose}</td>
                    <td className="px-4 py-3">{app.scoreTotal ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', APP_STATUS_BADGE[app.status])}>
                        {APP_STATUS_LABELS[app.status] || app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{format(new Date(app.createdAt), 'd MMM yyyy', { locale: ru })}</td>
                    <td className="px-4 py-3">
                      <Link href={`/applications/${app.id}`} className="text-blue-600 hover:underline text-xs">Открыть</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Application Modal */}
      {showAppForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAppForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Новая заявка</h2>
            {appError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{appError}</div>
            )}
            <form onSubmit={handleNewApplication} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Сумма займа (₸) *</label>
                <input required type="number" min="10000" value={appForm.amount}
                  onChange={e => setAppForm({ ...appForm, amount: e.target.value })}
                  placeholder="1000000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Срок (месяцев) *</label>
                <input required type="number" min="1" max="120" value={appForm.term}
                  onChange={e => setAppForm({ ...appForm, term: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Цель *</label>
                <input required value={appForm.purpose}
                  onChange={e => setAppForm({ ...appForm, purpose: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAppForm(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium">
                  Отмена
                </button>
                <button type="submit" disabled={appLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium">
                  {appLoading ? 'Создание...' : 'Создать заявку'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
