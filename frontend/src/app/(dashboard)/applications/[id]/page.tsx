'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { applicationsApi } from '@/lib/api';
import type { LoanApplication, ScoreBreakdown } from '@/types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import clsx from 'clsx';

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
  MANUAL_REVIEW: 'На ручной проверке',
  APPROVED: 'Одобрена',
  DECLINED: 'Отклонена',
  CANCELLED: 'Отменена',
  DRAFT: 'Черновик',
};

const RISK_COLORS: Record<string, string> = {
  A: 'text-green-600',
  B: 'text-blue-600',
  C: 'text-yellow-600',
  D: 'text-orange-600',
  E: 'text-red-600',
};

function getRiskGrade(score: number): string {
  if (score >= 800) return 'A';
  if (score >= 650) return 'B';
  if (score >= 500) return 'C';
  if (score >= 350) return 'D';
  return 'E';
}

function ScoreBar({ label, score, max }: { label: string; score: number; max: number }) {
  const pct = Math.round((score / max) * 100);
  const color =
    pct >= 80 ? 'bg-green-500' :
    pct >= 60 ? 'bg-blue-500' :
    pct >= 40 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="text-slate-500">{score} / {max}</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full transition-all duration-500', color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const appId = params.id as string;
  const [app, setApp] = useState<LoanApplication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [decisionLoading, setDecisionLoading] = useState<'approve' | 'decline' | null>(null);
  const [notes, setNotes] = useState('');

  const load = async () => {
    try {
      const res = await applicationsApi.get(appId);
      setApp(res.data);
    } catch {
      router.push('/applications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [appId]); // eslint-disable-line

  const handleScore = async () => {
    setScoreLoading(true);
    try {
      await applicationsApi.score(appId);
      await load();
    } finally {
      setScoreLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!confirm('Одобрить эту заявку?')) return;
    setDecisionLoading('approve');
    try {
      await applicationsApi.approve(appId, notes || 'Одобрено менеджером');
      await load();
    } finally {
      setDecisionLoading(null);
    }
  };

  const handleDecline = async () => {
    if (!notes.trim()) {
      alert('Укажите причину отказа');
      return;
    }
    setDecisionLoading('decline');
    try {
      await applicationsApi.decline(appId, notes);
      await load();
    } finally {
      setDecisionLoading(null);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-32 bg-white rounded-xl" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-64 bg-white rounded-xl" />
        <div className="h-64 bg-white rounded-xl" />
      </div>
    </div>;
  }

  if (!app) return null;

  const breakdown = app.scoreBreakdown as ScoreBreakdown | null;
  const riskGrade = app.scoreTotal != null ? getRiskGrade(app.scoreTotal) : null;
  const scorePercent = app.scoreTotal != null ? Math.round((app.scoreTotal / 1000) * 100) : 0;
  const canDecide = ['SUBMITTED', 'SCORING', 'MANUAL_REVIEW'].includes(app.status);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold text-slate-800">
                Заявка #{app.id.slice(-8).toUpperCase()}
              </h1>
              <span className={clsx('px-2.5 py-1 rounded-full text-xs font-semibold', STATUS_BADGE[app.status])}>
                {STATUS_LABELS[app.status] || app.status}
              </span>
            </div>
            <p className="text-sm text-slate-500">
              Создана {format(new Date(app.createdAt), 'd MMMM yyyy, HH:mm', { locale: ru })}
            </p>
          </div>
          <Link href="/applications" className="text-sm text-blue-600 hover:underline">
            ← Все заявки
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client info */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Данные клиента</h2>
          {app.client && (
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">ФИО</span>
                <Link href={`/clients/${app.clientId}`} className="font-medium text-blue-600 hover:underline">
                  {app.client.lastName} {app.client.firstName}
                </Link>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">ИИН</span>
                <span className="font-mono font-medium">{app.client.iin}</span>
              </div>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Параметры займа</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Сумма</span>
                <span className="font-semibold text-lg text-slate-800">{Number(app.amount).toLocaleString('ru')} ₸</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Срок</span>
                <span className="font-medium">{app.term} мес.</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Цель</span>
                <span className="font-medium">{app.purpose}</span>
              </div>
            </div>
          </div>

          {app.decisionAt && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Решение</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Дата решения</span>
                  <span>{format(new Date(app.decisionAt), 'd MMM yyyy', { locale: ru })}</span>
                </div>
                {app.decisionBy && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Менеджер</span>
                    <span>{app.decisionBy.firstName} {app.decisionBy.lastName}</span>
                  </div>
                )}
                {app.decisionNotes && (
                  <div className="mt-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
                    {app.decisionNotes}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Link to loan */}
          {app.loan && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <Link href={`/loans/${app.loan.id}`}
                className="flex items-center justify-between p-3 bg-green-50 rounded-lg hover:bg-green-100 transition">
                <span className="text-sm font-medium text-green-700">Открыть займ</span>
                <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          )}
        </div>

        {/* Scoring */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-700">Скоринг</h2>
            {canDecide && (
              <button
                onClick={handleScore}
                disabled={scoreLoading}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded-lg transition disabled:opacity-50"
              >
                {scoreLoading ? 'Расчёт...' : 'Пересчитать'}
              </button>
            )}
          </div>

          {app.scoreTotal != null ? (
            <>
              {/* Total score gauge */}
              <div className="text-center mb-5">
                <div className={clsx('text-5xl font-black', RISK_COLORS[riskGrade || 'E'])}>
                  {app.scoreTotal}
                </div>
                <div className="text-sm text-slate-500 mt-1">из 1000 баллов</div>
                <div className={clsx('inline-block px-4 py-1.5 rounded-full text-sm font-bold mt-2', {
                  'bg-green-100 text-green-700': riskGrade === 'A',
                  'bg-blue-100 text-blue-700': riskGrade === 'B',
                  'bg-yellow-100 text-yellow-700': riskGrade === 'C',
                  'bg-orange-100 text-orange-700': riskGrade === 'D',
                  'bg-red-100 text-red-700': riskGrade === 'E',
                })}>
                  Риск-класс {riskGrade}
                </div>

                <div className="mt-3 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={clsx('h-full rounded-full',
                      scorePercent >= 70 ? 'bg-green-500' :
                      scorePercent >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                    )}
                    style={{ width: `${scorePercent}%` }}
                  />
                </div>
              </div>

              {/* Breakdown bars */}
              {breakdown && (
                <div className="space-y-3">
                  {Object.values(breakdown).map((factor, i) => (
                    <ScoreBar key={i} label={factor.label} score={factor.score} max={factor.max} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <svg className="w-10 h-10 mx-auto mb-2 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-sm">Скоринг не проведён</p>
              {canDecide && (
                <button onClick={handleScore} disabled={scoreLoading}
                  className="mt-3 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition">
                  Запустить скоринг
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Decision section */}
      {canDecide && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Принять решение</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Комментарий</label>
              <textarea
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Введите комментарий к решению..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleApprove}
                disabled={decisionLoading === 'approve'}
                className="flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg text-sm transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {decisionLoading === 'approve' ? 'Обработка...' : 'Одобрить'}
              </button>
              <button
                onClick={handleDecline}
                disabled={decisionLoading === 'decline'}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-lg text-sm transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                {decisionLoading === 'decline' ? 'Обработка...' : 'Отклонить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
