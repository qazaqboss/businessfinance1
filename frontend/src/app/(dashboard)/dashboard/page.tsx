'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { dashboardApi } from '@/lib/api';
import StatsCard from '@/components/StatsCard';
import type { DashboardStats, LoanApplication } from '@/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import Link from 'next/link';

const RISK_COLORS: Record<string, string> = {
  A: '#22c55e',
  B: '#3b82f6',
  C: '#eab308',
  D: '#f97316',
  E: '#ef4444',
  UNKNOWN: '#94a3b8',
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Черновик',
  SUBMITTED: 'Подана',
  SCORING: 'Скоринг',
  MANUAL_REVIEW: 'На проверке',
  APPROVED: 'Одобрена',
  DECLINED: 'Отклонена',
  CANCELLED: 'Отменена',
};

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: 'bg-blue-100 text-blue-700',
  SCORING: 'bg-purple-100 text-purple-700',
  MANUAL_REVIEW: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  DECLINED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-slate-100 text-slate-500',
  DRAFT: 'bg-slate-100 text-slate-500',
};

function formatKzt(amount: number) {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)} млн ₸`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(0)} тыс. ₸`;
  return `${amount.toFixed(0)} ₸`;
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
      <div className="h-3 bg-slate-200 rounded w-24 mb-3" />
      <div className="h-7 bg-slate-200 rounded w-32 mb-2" />
      <div className="h-3 bg-slate-200 rounded w-20" />
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const result = await dashboardApi.getStats();
        setStats(result.data);
      } catch {
        setError('Ошибка загрузки данных');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-500 font-medium">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-2 text-sm text-blue-600 hover:underline">
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  if (isLoading || !stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Row 1 - main stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Всего клиентов"
          value={stats.totalClients.toLocaleString('ru')}
          subtitle={`${stats.activeClients} активных`}
          trend="up"
          trendValue={`${stats.activeClients} активных`}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Активные займы"
          value={stats.activeLoans.toLocaleString('ru')}
          subtitle={`${stats.totalLoans} всего займов`}
          trend="up"
          trendValue={`${stats.paidLoans} погашено`}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Общая выдача"
          value={formatKzt(stats.totalDisbursed)}
          subtitle={`Остаток: ${formatKzt(stats.totalOutstanding)}`}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
        <StatsCard
          title="Сбор платежей"
          value={`${stats.collectionRate}%`}
          subtitle="% от выданных средств"
          trend={stats.collectionRate >= 80 ? 'up' : stats.collectionRate >= 60 ? 'neutral' : 'down'}
          trendValue={stats.collectionRate >= 80 ? 'Хороший уровень' : 'Требует внимания'}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Заявок в работе"
          value={stats.pendingApplications.toLocaleString('ru')}
          subtitle={`${stats.totalApplications} всего заявок`}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatsCard
          title="Процент одобрений"
          value={`${stats.approvalRate}%`}
          subtitle={`${stats.approvedApplications} одобрено`}
          trend={stats.approvalRate >= 60 ? 'up' : 'neutral'}
          trendValue={`${stats.declinedApplications} отклонено`}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Средний займ"
          value={formatKzt(stats.avgLoanAmount)}
          subtitle="Средняя сумма выдачи"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
          }
        />
        <StatsCard
          title="Просрочка"
          value={`${stats.defaultedLoans}`}
          subtitle="Займов в дефолте"
          trend={stats.defaultedLoans > 0 ? 'down' : 'up'}
          trendValue={stats.defaultedLoans > 0 ? 'Требует внимания' : 'Всё в норме'}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart - Monthly disbursements */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Выдача займов по месяцам</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.monthlyDisbursements.slice(-6)} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`} />
              <Tooltip
                formatter={(value: number) => [formatKzt(value), 'Выдано']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
              />
              <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart - Risk grades */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Портфель по рейтингу риска</h3>
          {stats.portfolioByRiskGrade.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={stats.portfolioByRiskGrade}
                  dataKey="count"
                  nameKey="grade"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {stats.portfolioByRiskGrade.map((entry) => (
                    <Cell key={entry.grade} fill={RISK_COLORS[entry.grade] || '#94a3b8'} />
                  ))}
                </Pie>
                <Legend
                  formatter={(value) => `Класс ${value}`}
                  iconSize={10}
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [value + ' займов', `Класс ${name}`]}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-slate-400 text-sm">
              Нет данных
            </div>
          )}
        </div>
      </div>

      {/* Bottom tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700">Последние заявки</h3>
            <Link href="/applications" className="text-xs text-blue-600 hover:underline">Все заявки</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {stats.recentApplications.length === 0 ? (
              <p className="text-sm text-slate-400 px-5 py-4">Нет данных</p>
            ) : (
              stats.recentApplications.map((app: LoanApplication) => (
                <div key={app.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition">
                  <div>
                    <Link href={`/applications/${app.id}`} className="text-sm font-medium text-slate-800 hover:text-blue-600">
                      {app.client?.firstName} {app.client?.lastName}
                    </Link>
                    <p className="text-xs text-slate-400">{Number(app.amount).toLocaleString('ru')} ₸ · {app.term} мес</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[app.status] || 'bg-slate-100 text-slate-500'}`}>
                    {STATUS_LABELS[app.status] || app.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700">Последние платежи</h3>
            <Link href="/payments" className="text-xs text-blue-600 hover:underline">Все платежи</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {stats.recentPayments.length === 0 ? (
              <p className="text-sm text-slate-400 px-5 py-4">Нет данных</p>
            ) : (
              stats.recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {payment.loan?.client?.firstName} {payment.loan?.client?.lastName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {format(new Date(payment.paidAt), 'd MMM yyyy', { locale: ru })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">+{Number(payment.amount).toLocaleString('ru')} ₸</p>
                    <p className="text-xs text-slate-400">{payment.method}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
