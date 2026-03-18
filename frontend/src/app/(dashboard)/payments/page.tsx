'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { paymentsApi } from '@/lib/api';
import type { Payment } from '@/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import clsx from 'clsx';

const METHOD_LABELS: Record<string, string> = {
  CASH: 'Наличные',
  BANK_TRANSFER: 'Банк. перевод',
  ONLINE: 'Онлайн',
  CARD: 'Карта',
};

const STATUS_BADGE: Record<string, string> = {
  COMPLETED: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  FAILED: 'bg-red-100 text-red-700',
  REVERSED: 'bg-slate-100 text-slate-500',
};

const STATUS_LABELS: Record<string, string> = {
  COMPLETED: 'Проведён',
  PENDING: 'В обработке',
  FAILED: 'Ошибка',
  REVERSED: 'Отменён',
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loanIdFilter, setLoanIdFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await paymentsApi.list({
          page,
          limit: 20,
          loanId: loanIdFilter || undefined,
        });
        setPayments(res.data);
        setTotal(res.pagination.total);
        setPages(res.pagination.pages);
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [page, loanIdFilter]);

  const totalAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Фильтр по ID займа..."
            value={loanIdFilter}
            onChange={(e) => { setLoanIdFilter(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>
        <div className="ml-auto flex gap-4 items-center">
          <span className="text-sm text-slate-500">
            Всего: <span className="font-semibold text-slate-700">{total}</span> платежей
          </span>
          {payments.length > 0 && (
            <span className="text-sm font-semibold text-green-600">
              Сумма: {totalAmount.toLocaleString('ru')} ₸
            </span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Клиент</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Займ</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Сумма</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Осн. долг</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Проценты</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Метод</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">Статус</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Дата</th>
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
              ) : payments.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">Платежи не найдены</td></tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-800">
                        {payment.loan?.client?.lastName} {payment.loan?.client?.firstName}
                      </span>
                      <p className="text-xs text-slate-400 font-mono">{payment.loan?.client?.iin}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/loans/${payment.loanId}`} className="text-blue-600 hover:underline font-mono text-xs">
                        #{payment.loanId.slice(-8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-green-600">
                      +{Number(payment.amount).toLocaleString('ru')} ₸
                    </td>
                    <td className="px-4 py-3 text-right text-blue-600">
                      {Number(payment.principal).toLocaleString('ru')} ₸
                    </td>
                    <td className="px-4 py-3 text-right text-orange-500">
                      {Number(payment.interest).toLocaleString('ru')} ₸
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {METHOD_LABELS[payment.method] || payment.method}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', STATUS_BADGE[payment.status] || 'bg-slate-100 text-slate-500')}>
                        {STATUS_LABELS[payment.status] || payment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {format(new Date(payment.paidAt), 'd MMM yyyy', { locale: ru })}
                    </td>
                  </tr>
                ))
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
