'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { applicationsApi } from '@/lib/api';
import type { LoanApplication } from '@/types';
import { ApplicationStatus } from '@/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import clsx from 'clsx';

const STATUS_TABS = [
  { key: 'ALL', label: 'Все' },
  { key: 'SUBMITTED', label: 'Поданы' },
  { key: 'SCORING', label: 'Скоринг' },
  { key: 'MANUAL_REVIEW', label: 'На проверке' },
  { key: 'APPROVED', label: 'Одобрены' },
  { key: 'DECLINED', label: 'Отклонены' },
];

const STATUS_BADGE: Record<string, string> = {
  SUBMITTED: 'bg-blue-100 text-blue-700',
  SCORING: 'bg-purple-100 text-purple-700',
  MANUAL_REVIEW: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  DECLINED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-slate-100 text-slate-500',
  DRAFT: 'bg-slate-100 text-slate-500',
};

const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: 'Подана',
  SCORING: 'Скоринг',
  MANUAL_REVIEW: 'На проверке',
  APPROVED: 'Одобрена',
  DECLINED: 'Отклонена',
  CANCELLED: 'Отменена',
  DRAFT: 'Черновик',
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [activeTab, setActiveTab] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await applicationsApi.list({
        page,
        limit: 20,
        status: activeTab !== 'ALL' ? activeTab : undefined,
      });
      setApplications(res.data);
      setTotal(res.pagination.total);
      setPages(res.pagination.pages);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, activeTab]); // eslint-disable-line

  const handleScore = async (id: string) => {
    setActionLoading(id + '-score');
    try {
      await applicationsApi.score(id);
      await load();
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (id: string) => {
    if (!confirm('Одобрить заявку?')) return;
    setActionLoading(id + '-approve');
    try {
      await applicationsApi.approve(id, 'Одобрено менеджером');
      await load();
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (id: string) => {
    const notes = prompt('Причина отказа:');
    if (!notes) return;
    setActionLoading(id + '-decline');
    try {
      await applicationsApi.decline(id, notes);
      await load();
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Status tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 overflow-x-auto">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setPage(1); }}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap',
              activeTab === tab.key
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-slate-500">Всего: <span className="font-medium text-slate-700">{total}</span> заявок</p>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Клиент</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">Сумма</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">Срок</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">Скор</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">Статус</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Назначен</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Дата</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 text-center">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-slate-200 rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">Заявки не найдены</td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3">
                      <Link href={`/applications/${app.id}`} className="font-medium text-slate-800 hover:text-blue-600">
                        {app.client?.lastName} {app.client?.firstName}
                      </Link>
                      <p className="text-xs text-slate-400 font-mono">{app.client?.iin}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{Number(app.amount).toLocaleString('ru')} ₸</td>
                    <td className="px-4 py-3 text-center">{app.term} мес.</td>
                    <td className="px-4 py-3 text-center">
                      {app.scoreTotal != null ? (
                        <span className={clsx(
                          'font-bold',
                          app.scoreTotal >= 700 ? 'text-green-600' :
                          app.scoreTotal >= 500 ? 'text-yellow-600' : 'text-red-500'
                        )}>
                          {app.scoreTotal}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', STATUS_BADGE[app.status] || 'bg-slate-100 text-slate-500')}>
                        {STATUS_LABELS[app.status] || app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {app.assignedTo ? `${app.assignedTo.firstName} ${app.assignedTo.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {format(new Date(app.createdAt), 'd MMM yy', { locale: ru })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <Link href={`/applications/${app.id}`}
                          className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition">
                          Открыть
                        </Link>
                        {['SUBMITTED', 'MANUAL_REVIEW'].includes(app.status) && (
                          <>
                            <button
                              onClick={() => handleApprove(app.id)}
                              disabled={actionLoading === app.id + '-approve'}
                              className="px-2 py-1 text-xs text-green-600 hover:bg-green-50 rounded transition disabled:opacity-50">
                              Одобр.
                            </button>
                            <button
                              onClick={() => handleDecline(app.id)}
                              disabled={actionLoading === app.id + '-decline'}
                              className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50">
                              Откл.
                            </button>
                          </>
                        )}
                      </div>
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
