'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { loansApi, paymentsApi } from '@/lib/api';
import type { Loan, ScheduleItem } from '@/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import clsx from 'clsx';

const METHOD_LABELS: Record<string, string> = {
  CASH: 'Наличные',
  BANK_TRANSFER: 'Банковский перевод',
  ONLINE: 'Онлайн',
  CARD: 'Карта',
};

export default function LoanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const loanId = params.id as string;
  const [loan, setLoan] = useState<Loan | null>(null);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ amount: '', method: 'CASH', notes: '' });
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const load = async () => {
    try {
      const res = await loansApi.get(loanId);
      setLoan(res.data);
    } catch {
      router.push('/loans');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [loanId]); // eslint-disable-line

  const loadSchedule = async () => {
    setScheduleLoading(true);
    try {
      const res = await loansApi.getSchedule(loanId);
      setSchedule(res.data);
      setShowSchedule(true);
    } finally {
      setScheduleLoading(false);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentLoading(true);
    setPaymentError('');
    try {
      await paymentsApi.create({
        loanId,
        amount: parseFloat(paymentForm.amount),
        method: paymentForm.method,
        notes: paymentForm.notes || undefined,
      });
      setShowPaymentModal(false);
      setPaymentForm({ amount: '', method: 'CASH', notes: '' });
      await load();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      setPaymentError(axiosErr.response?.data?.error || 'Ошибка записи платежа');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-32 bg-white rounded-xl" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 bg-white rounded-xl" />)}
      </div>
    </div>;
  }

  if (!loan) return null;

  const principal = Number(loan.principalAmount);
  const outstanding = Number(loan.outstandingBalance);
  const paidAmount = principal - outstanding;
  const paidPercent = Math.round((paidAmount / principal) * 100);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              Займ #{loan.id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Клиент: {' '}
              <Link href={`/clients/${loan.clientId}`} className="text-blue-600 hover:underline font-medium">
                {loan.client?.lastName} {loan.client?.firstName}
              </Link>
              {loan.client?.iin && <span className="font-mono ml-2 text-slate-400">({loan.client.iin})</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={clsx(
              'px-3 py-1 rounded-full text-sm font-semibold',
              loan.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
              loan.status === 'PAID' ? 'bg-blue-100 text-blue-700' :
              'bg-red-100 text-red-700'
            )}>
              {loan.status === 'ACTIVE' ? 'Активный' : loan.status === 'PAID' ? 'Погашен' : loan.status}
            </span>
            <Link href="/loans" className="text-sm text-blue-600 hover:underline">← Займы</Link>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 uppercase font-medium">Сумма займа</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{principal.toLocaleString('ru')} ₸</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 uppercase font-medium">Остаток долга</p>
          <p className={clsx('text-2xl font-bold mt-1', outstanding > 0 ? 'text-orange-600' : 'text-green-600')}>
            {outstanding.toLocaleString('ru')} ₸
          </p>
          <div className="mt-2 h-1.5 bg-slate-100 rounded-full">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${paidPercent}%` }} />
          </div>
          <p className="text-xs text-slate-400 mt-1">{paidPercent}% погашено</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 uppercase font-medium">Процентная ставка</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{(Number(loan.interestRate) * 100).toFixed(0)}%</p>
          <p className="text-xs text-slate-400 mt-1">годовых</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 uppercase font-medium">Срок</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{loan.termMonths} мес.</p>
          <p className="text-xs text-slate-400 mt-1">
            {loan.nextPaymentDate
              ? `Сл. платёж: ${format(new Date(loan.nextPaymentDate), 'd MMM', { locale: ru })}`
              : `до ${format(new Date(loan.endDate), 'MMM yyyy', { locale: ru })}`
            }
          </p>
        </div>
      </div>

      {/* Actions */}
      {loan.status === 'ACTIVE' && (
        <div className="flex gap-3">
          <button
            onClick={() => setShowPaymentModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Записать платёж
          </button>
          <button
            onClick={showSchedule ? () => setShowSchedule(false) : loadSchedule}
            disabled={scheduleLoading}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-sm font-medium rounded-lg transition"
          >
            {scheduleLoading ? 'Загрузка...' : showSchedule ? 'Скрыть график' : 'График платежей'}
          </button>
        </div>
      )}

      {/* Amortization Schedule */}
      {showSchedule && schedule.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">График погашения</h2>
          </div>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50">
                <tr className="border-b border-slate-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">№</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Дата</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Платёж</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Основной долг</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Проценты</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Остаток</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {schedule.map((row) => (
                  <tr key={row.period} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 text-slate-500">{row.period}</td>
                    <td className="px-4 py-2.5">{format(new Date(row.paymentDate), 'd MMM yyyy', { locale: ru })}</td>
                    <td className="px-4 py-2.5 text-right font-medium">{row.payment.toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-2.5 text-right text-blue-600">{row.principal.toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-2.5 text-right text-orange-500">{row.interest.toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-2.5 text-right">{row.balance.toLocaleString('ru')} ₸</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment History */}
      {loan.payments && loan.payments.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">История платежей ({loan.payments.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Дата</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Сумма</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Осн. долг</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Проценты</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Метод</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Принял</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loan.payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">{format(new Date(payment.paidAt), 'd MMM yyyy', { locale: ru })}</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-600">+{Number(payment.amount).toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-3 text-right text-blue-600">{Number(payment.principal).toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-3 text-right text-orange-500">{Number(payment.interest).toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-3 text-slate-500">{METHOD_LABELS[payment.method] || payment.method}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {payment.createdBy ? `${payment.createdBy.firstName} ${payment.createdBy.lastName}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowPaymentModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-base font-semibold text-slate-800 mb-4">Записать платёж</h2>
            {paymentError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{paymentError}</div>
            )}
            <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Сумма платежа (₸) *</label>
                <input required type="number" min="1" value={paymentForm.amount}
                  onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  placeholder={loan.nextPaymentAmount ? Number(loan.nextPaymentAmount).toString() : '50000'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                {loan.nextPaymentAmount && (
                  <p className="text-xs text-slate-500 mt-1">
                    По графику: {Number(loan.nextPaymentAmount).toLocaleString('ru')} ₸
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Метод оплаты</label>
                <select value={paymentForm.method} onChange={e => setPaymentForm({ ...paymentForm, method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="CASH">Наличные</option>
                  <option value="BANK_TRANSFER">Банковский перевод</option>
                  <option value="ONLINE">Онлайн</option>
                  <option value="CARD">Карта</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Заметки</label>
                <input value={paymentForm.notes} onChange={e => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowPaymentModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium">
                  Отмена
                </button>
                <button type="submit" disabled={paymentLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium">
                  {paymentLoading ? 'Запись...' : 'Записать'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
