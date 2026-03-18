'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loansApi } from '@/lib/api';
import type { Loan } from '@/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import clsx from 'clsx';

const STATUS_TABS = [
  { key: 'ALL', label: 'Все' },
  { key: 'ACTIVE', label: 'Активные' },
  { key: 'PAID', label: 'Погашены' },
  { key: 'DEFAULTED', label: 'Просрочены' },
];

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  PAID: 'bg-blue-100 text-blue-700',
  DEFAULTED: 'bg-red-100 text-red-700',
  WRITTEN_OFF: 'bg-slate-100 text-slate-500',
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Активный',
  PAID: 'Погашен',
  DEFAULTED: 'Просрочен',
  WRITTEN_OFF: 'Списан',
};

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [activeTab, setActiveTab] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await loansApi.list({
          page,
          limit: 20,
          status: activeTab !== 'ALL' ? activeTab : undefined,
        });
        setLoans(res.data);
        setTotal(res.pagination.total);
        setPages(res.pagination.pages);
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [page, activeTab]);

  return (
    <div className="space-y-4">
      {/* Status tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setPage(1); }}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition',
              activeTab === tab.key
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-slate-500">Всего: <span className="font-medium text-slate-700">{total}</span> займов</p>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Клиент</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Сумма</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Остаток</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">Ставка</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">Срок</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">След. платёж</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">Статус</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-slate-200 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : loans.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">Займы не найдены</td></tr>
              ) : (
                loans.map((loan) => {
                  const principal = Number(loan.principalAmount);
                  const outstanding = Number(loan.outstandingBalance);
                  const paidPct = principal > 0 ? Math.round(((principal - outstanding) / principal) * 100) : 0;

                  return (
                    <tr key={loan.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3">
                        <Link href={`/loans/${loan.id}`} className="font-medium text-slate-800 hover:text-blue-600">
                          {loan.client?.lastName} {loan.client?.firstName}
                        </Link>
                        <p className="text-xs text-slate-400 font-mono">{loan.client?.iin}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{principal.toLocaleString('ru')} ₸</td>
                      <td className="px-4 py-3 text-right">
                        <span className={outstanding > 0 ? 'text-orange-600 font-medium' : 'text-green-600'}>
                          {outstanding.toLocaleString('ru')} ₸
                        </span>
                        <div className="w-16 h-1 bg-slate-100 rounded-full mt-1 ml-auto">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${paidPct}%` }} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">{(Number(loan.interestRate) * 100).toFixed(0)}%</td>
                      <td className="px-4 py-3 text-center">{loan.termMonths} мес.</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        {loan.nextPaymentDate
                          ? format(new Date(loan.nextPaymentDate), 'd MMM yyyy', { locale: ru })
                          : '—'}
                        {loan.nextPaymentAmount && (
                          <p className="font-medium text-slate-700">{Number(loan.nextPaymentAmount).toLocaleString('ru')} ₸</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', STATUS_BADGE[loan.status] || 'bg-slate-100 text-slate-500')}>
                          {STATUS_LABELS[loan.status] || loan.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/loans/${loan.id}`} className="text-blue-600 hover:underline text-xs">Открыть</Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Страница {page} из {pages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-md disabled:opacity-50 hover:bg-slate-50">Назад</button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-md disabled:opacity-50 hover:bg-slate-50">Вперёд</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
